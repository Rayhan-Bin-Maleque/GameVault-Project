
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { randomUUID } from 'node:crypto';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import {
  Payment,
  PaymentStatus,
  PaymentMethod,
} from './entities/payment.entity.js';

import {
  Order,
  OrderStatus,
} from '../orders/entities/order.entity.js';

import { OrderItem } from '../orders/entities/order-item.entity.js';
import { LibraryItem } from '../orders/entities/library-item.entity.js';

import { CreatePaymentDto } from './dto/create-payment.dto.js';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,

    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
  ) {}

  // Create a pending simulated payment
  async createPayment(
    customerId: string,
    dto: CreatePaymentDto,
  ): Promise<Payment> {
    return this.paymentRepository.manager.transaction(
      async (manager) => {
        const orderRepository =
          manager.getRepository(Order);

        const paymentRepository =
          manager.getRepository(Payment);

        const order = await orderRepository
          .createQueryBuilder('o')
          .innerJoin('o.customer', 'customer')
          .where('o.id = :orderId', {
            orderId: dto.orderId,
          })
          .andWhere('customer.id = :customerId', {
            customerId,
          })
          .setLock(
            'pessimistic_write',
            undefined,
            ['o'],
          )
          .getOne();

        if (!order) {
          throw new NotFoundException(
            'Order not found',
          );
        }

        if (order.status !== OrderStatus.PENDING) {
          throw new BadRequestException(
            'Payment cannot be started for this order',
          );
        }

        const amount = Number(order.totalAmount);

        if (
          !Number.isFinite(amount) ||
          amount <= 0
        ) {
          throw new BadRequestException(
            'Order total must be greater than zero',
          );
        }

        const existingPayment =
          await paymentRepository.findOne({
            where: {
              orderId: order.id,
            },
          });

        if (existingPayment) {
          throw new ConflictException(
            'Payment already exists for this order',
          );
        }

        const payment = paymentRepository.create({
          orderId: order.id,
          amount: order.totalAmount,
          method: PaymentMethod.SIMULATED,
          status: PaymentStatus.PENDING,
          transactionReference: null,
        });

        return paymentRepository.save(payment);
      },
    );
  }

  // Complete a simulated payment and grant game ownership
  async completePayment(
    customerId: string,
    paymentId: string,
  ) {
    return this.paymentRepository.manager.transaction(
      async (manager) => {
        const orderRepository =
          manager.getRepository(Order);

        const paymentRepository =
          manager.getRepository(Payment);

        const orderItemRepository =
          manager.getRepository(OrderItem);

        const libraryItemRepository =
          manager.getRepository(LibraryItem);

        // Find the payment first to identify its order
        const existingPayment =
          await paymentRepository.findOne({
            where: {
              id: paymentId,
            },
          });

        if (!existingPayment) {
          throw new NotFoundException(
            'Payment not found',
          );
        }

        // Verify ownership and lock the order
        const order = await orderRepository
          .createQueryBuilder('o')
          .innerJoin('o.customer', 'customer')
          .where('o.id = :orderId', {
            orderId: existingPayment.orderId,
          })
          .andWhere('customer.id = :customerId', {
            customerId,
          })
          .setLock(
            'pessimistic_write',
            undefined,
            ['o'],
          )
          .getOne();

        if (!order) {
          throw new NotFoundException(
            'Payment not found',
          );
        }

        // Lock the payment
        const payment = await paymentRepository
          .createQueryBuilder('payment')
          .where('payment.id = :paymentId', {
            paymentId,
          })
          .andWhere('payment.orderId = :orderId', {
            orderId: order.id,
          })
          .setLock('pessimistic_write')
          .getOne();

        if (!payment) {
          throw new NotFoundException(
            'Payment not found',
          );
        }

        // Return the previous result if payment was already completed
        if (payment.status === PaymentStatus.COMPLETED) {
          if (order.status !== OrderStatus.CONFIRMED) {
            throw new ConflictException(
              'Payment and order statuses are inconsistent',
            );
          }

          const orderItems =
            await orderItemRepository.find({
              where: {
                order: { id: order.id },
              },
            });

          const existingLibraryItems =
            await libraryItemRepository.find({
              where: {
                userId: customerId,
                gameId: In(
                  orderItems.map((item) => item.gameId),
                ),
              },
            });

          return {
            message:
              'Payment was already completed successfully',
            payment,
            order: {
              id: order.id,
              status: order.status,
            },
            library: {
              message:
                'Purchased games are already in your library',
              totalGames: existingLibraryItems.length,
            },
          };
        }

        if (payment.status !== PaymentStatus.PENDING) {
          throw new ConflictException(
            'Payment is not pending',
          );
        }

        if (order.status !== OrderStatus.PENDING) {
          throw new BadRequestException(
            'Order is not pending',
          );
        }

        if (payment.method !== PaymentMethod.SIMULATED) {
          throw new BadRequestException(
            'Unsupported payment method',
          );
        }

        if (payment.amount !== order.totalAmount) {
          throw new BadRequestException(
            'Payment amount does not match order total',
          );
        }

        // Retrieve all games included in this order
        const orderItems = await orderItemRepository.find({
          where: {
            order: { id: order.id },
          },
        });

        if (orderItems.length === 0) {
          throw new BadRequestException(
            'Cannot complete payment for an order without items',
          );
        }

        // Prepare unique game IDs
        const uniqueGameIds = [
          ...new Set(
            orderItems.map((item) => item.gameId),
          ),
        ];

        const libraryItems = uniqueGameIds.map(
          (gameId) => ({
            userId: customerId,
            gameId,
          }),
        );

        // Insert ownership records
        const ownershipResult =
          await libraryItemRepository
            .createQueryBuilder()
            .insert()
            .into(LibraryItem)
            .values(libraryItems)
            .orIgnore()
            .returning('*')
            .execute();

        // Detect duplicate ownership
        const insertedCount =
          ownershipResult.raw.length;

        if (insertedCount !== libraryItems.length) {
          throw new ConflictException(
            'One or more games are already owned by this customer. Payment completion was rolled back.',
          );
        }

        // Mark payment as completed
        payment.status = PaymentStatus.COMPLETED;

        payment.transactionReference =
          `SIM-${randomUUID()}`;

        // Confirm the order
        order.status = OrderStatus.CONFIRMED;

        await orderRepository.save(order);

        const savedPayment =
          await paymentRepository.save(payment);

        return {
          message: 'Simulated payment completed successfully',
          payment: savedPayment,
          order: {
            id: order.id,
            status: order.status,
          },
          library: {
            message: 'Purchased games added to your library',
            totalGames: uniqueGameIds.length,
          },
        };
      },
    );
  }

  // Mark a pending simulated payment as failed
  async failPayment(
    customerId: string,
    paymentId: string,
  ) {
    return this.paymentRepository.manager.transaction(
      async (manager) => {
        const orderRepository =
          manager.getRepository(Order);

        const paymentRepository =
          manager.getRepository(Payment);

        const existingPayment =
          await paymentRepository.findOne({
            where: {
              id: paymentId,
            },
          });

        if (!existingPayment) {
          throw new NotFoundException(
            'Payment not found',
          );
        }

        // Verify customer ownership and lock the order
        const order = await orderRepository
          .createQueryBuilder('o')
          .innerJoin('o.customer', 'customer')
          .where('o.id = :orderId', {
            orderId: existingPayment.orderId,
          })
          .andWhere('customer.id = :customerId', {
            customerId,
          })
          .setLock(
            'pessimistic_write',
            undefined,
            ['o'],
          )
          .getOne();

        if (!order) {
          throw new NotFoundException(
            'Payment not found',
          );
        }

        // Lock payment
        const payment = await paymentRepository
          .createQueryBuilder('payment')
          .where('payment.id = :paymentId', {
            paymentId,
          })
          .andWhere('payment.orderId = :orderId', {
            orderId: order.id,
          })
          .setLock('pessimistic_write')
          .getOne();

        if (!payment) {
          throw new NotFoundException(
            'Payment not found',
          );
        }

        if (payment.status !== PaymentStatus.PENDING) {
          throw new ConflictException(
            'Only pending payments can be marked as failed',
          );
        }

        if (order.status !== OrderStatus.PENDING) {
          throw new BadRequestException(
            'Only payments for pending orders can be failed',
          );
        }

        if (payment.method !== PaymentMethod.SIMULATED) {
          throw new BadRequestException(
            'Unsupported payment method',
          );
        }

        payment.status = PaymentStatus.FAILED;

        const savedPayment =
          await paymentRepository.save(payment);

        return {
          message: 'Payment marked as failed successfully',
          payment: savedPayment,
          order: {
            id: order.id,
            status: order.status,
          },
        };
      },
    );
  }

  // Retry a previously failed simulated payment
  async retryPayment(
    customerId: string,
    paymentId: string,
  ) {
    return this.paymentRepository.manager.transaction(
      async (manager) => {
        const orderRepository =
          manager.getRepository(Order);

        const paymentRepository =
          manager.getRepository(Payment);

        const existingPayment =
          await paymentRepository.findOne({
            where: {
              id: paymentId,
            },
          });

        if (!existingPayment) {
          throw new NotFoundException(
            'Payment not found',
          );
        }

        // Verify customer ownership and lock the order
        const order = await orderRepository
          .createQueryBuilder('o')
          .innerJoin('o.customer', 'customer')
          .where('o.id = :orderId', {
            orderId: existingPayment.orderId,
          })
          .andWhere('customer.id = :customerId', {
            customerId,
          })
          .setLock(
            'pessimistic_write',
            undefined,
            ['o'],
          )
          .getOne();

        if (!order) {
          throw new NotFoundException(
            'Payment not found',
          );
        }

        // Lock payment
        const payment = await paymentRepository
          .createQueryBuilder('payment')
          .where('payment.id = :paymentId', {
            paymentId,
          })
          .andWhere('payment.orderId = :orderId', {
            orderId: order.id,
          })
          .setLock('pessimistic_write')
          .getOne();

        if (!payment) {
          throw new NotFoundException(
            'Payment not found',
          );
        }

        if (payment.status !== PaymentStatus.FAILED) {
          throw new ConflictException(
            'Only failed payments can be retried',
          );
        }

        if (order.status !== OrderStatus.PENDING) {
          throw new BadRequestException(
            'Only payments for pending orders can be retried',
          );
        }

        if (payment.method !== PaymentMethod.SIMULATED) {
          throw new BadRequestException(
            'Unsupported payment method',
          );
        }

        // Reset existing payment for another attempt
        payment.status = PaymentStatus.PENDING;
        payment.transactionReference = null;

        const savedPayment =
          await paymentRepository.save(payment);

        return {
          message: 'Payment retry initiated successfully',
          payment: savedPayment,
          order: {
            id: order.id,
            status: order.status,
          },
        };
      },
    );
  }

  // Get customer's payments
  async getMyPayments(
    customerId: string,
  ): Promise<Payment[]> {
    return this.paymentRepository
      .createQueryBuilder('payment')
      .innerJoin('payment.order', 'o')
      .innerJoin('o.customer', 'customer')
      .where('customer.id = :customerId', {
        customerId,
      })
      .orderBy('payment.createdAt', 'DESC')
      .getMany();
  }

  // Get a single payment
  async getMyPaymentById(
    customerId: string,
    paymentId: string,
  ): Promise<Payment> {
    const payment = await this.paymentRepository
      .createQueryBuilder('payment')
      .innerJoin('payment.order', 'o')
      .innerJoin('o.customer', 'customer')
      .where('payment.id = :paymentId', {
        paymentId,
      })
      .andWhere('customer.id = :customerId', {
        customerId,
      })
      .getOne();

    if (!payment) {
      throw new NotFoundException(
        'Payment not found',
      );
    }

    return payment;
  }
}
