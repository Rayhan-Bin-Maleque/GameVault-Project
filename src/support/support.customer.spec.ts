
import 'reflect-metadata';
import { describe, expect, it, vi } from 'vitest';
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import type { Repository } from 'typeorm';

import { SupportService } from './support.service.js';
import {
  TicketCategory,
  TicketPriority,
  TicketStatus,
  type SupportTicket,
} from './entities/support-ticket.entity.js';
import type { SupportMessage } from './entities/support-message.entity.js';
import {
  UserRole,
  type User,
} from '../users/entities/user.entity.js';

describe('SupportService - Customer and Conversation', () => {
  function createQueryBuilderMock() {
    return {
      innerJoin: vi.fn().mockReturnThis(),
      leftJoin: vi.fn().mockReturnThis(),
      addSelect: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      orderBy: vi.fn().mockReturnThis(),
      getMany: vi.fn(),
      getOne: vi.fn(),
    };
  }

  function setup(
    role: UserRole = UserRole.CUSTOMER,
    isActive = true,
    userId = 'user-1',
  ) {
    const user = {
      id: userId,
      role,
      isActive,
    };

    const ticketQuery = createQueryBuilderMock();
    const messageQuery = createQueryBuilderMock();

    const userRepository = {
      findOne: vi.fn().mockResolvedValue(user),
    };

    const ticketRepository = {
      find: vi.fn(),
      findOne: vi.fn(),

      create: vi.fn((data: Partial<SupportTicket>) => data),

      save: vi.fn((data: Partial<SupportTicket>) =>
        Promise.resolve({
          ...data,
          id: 'ticket-1',
        }),
      ),

      createQueryBuilder: vi.fn().mockReturnValue(ticketQuery),
    };

    const messageRepository = {
      create: vi.fn((data: Partial<SupportMessage>) => data),

      save: vi.fn((data: Partial<SupportMessage>) =>
        Promise.resolve({
          ...data,
          id: 'message-1',
        }),
      ),

      createQueryBuilder: vi.fn().mockReturnValue(messageQuery),
    };

    const service = new SupportService(
      ticketRepository as unknown as Repository<SupportTicket>,
      messageRepository as unknown as Repository<SupportMessage>,
      userRepository as unknown as Repository<User>,
    );

    return {
      service,
      user,
      userRepository,
      ticketRepository,
      messageRepository,
      ticketQuery,
      messageQuery,
    };
  }

  const ticketData = {
    subject: 'Game download problem',
    description: 'I cannot download my purchased game.',
    category: TicketCategory.GAME,
    priority: TicketPriority.MEDIUM,
  };

  // 1. Customer ticket creation

  it.each([
    TicketPriority.LOW,
    TicketPriority.MEDIUM,
    TicketPriority.HIGH,
  ])(
    'should allow customer to create a %s priority ticket',
    async (priority) => {
      const { service, user, ticketRepository } = setup();

      const result = await service.createTicket('user-1', {
        ...ticketData,
        priority,
      });

      expect(result.status).toBe(TicketStatus.OPEN);
      expect(result.priority).toBe(priority);
      expect(result.assignedTo).toBeNull();
      expect(result.resolvedAt).toBeNull();
      expect(result.reopenRequestedAt).toBeNull();
      expect(result.ticketNumber).toMatch(/^GV-\d{4}-[A-F0-9]{8}$/);

      expect(ticketRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          subject: ticketData.subject,
          description: ticketData.description,
          category: TicketCategory.GAME,
          customer: user,
          status: TicketStatus.OPEN,
          priority,
        }),
      );

      expect(ticketRepository.save).toHaveBeenCalledTimes(1);
    },
  );

  it('should reject URGENT priority from customer', async () => {
    const { service, ticketRepository } = setup();

    await expect(
      service.createTicket('user-1', {
        ...ticketData,
        priority: TicketPriority.URGENT,
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(ticketRepository.create).not.toHaveBeenCalled();
    expect(ticketRepository.save).not.toHaveBeenCalled();
  });

  it('should reject ticket creation by inactive customer', async () => {
    const { service, ticketRepository } = setup(
      UserRole.CUSTOMER,
      false,
    );

    await expect(
      service.createTicket('user-1', ticketData),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(ticketRepository.create).not.toHaveBeenCalled();
    expect(ticketRepository.save).not.toHaveBeenCalled();
  });

  // 2. Customer ticket list

  it('should retrieve only the customer own ticket list', async () => {
    const { service, ticketRepository } = setup();

    const tickets = [
      {
        id: 'ticket-1',
        customer: { id: 'user-1' },
      },
    ];

    ticketRepository.find.mockResolvedValue(tickets);

    const result = await service.getMyTickets('user-1');

    expect(result).toEqual(tickets);

    expect(ticketRepository.find).toHaveBeenCalledWith({
      where: {
        customer: { id: 'user-1' },
      },
      order: {
        createdAt: 'DESC',
      },
    });
  });

  // 3. Customer messages

  it('should allow customer to send a message to their active ticket', async () => {
    const {
      service,
      user,
      ticketRepository,
      messageRepository,
    } = setup();

    const ticket = {
      id: 'ticket-1',
      status: TicketStatus.IN_PROGRESS,
      customer: { id: 'user-1' },
    };

    ticketRepository.findOne.mockResolvedValue(ticket);

    const result = await service.createCustomerMessage(
      'user-1',
      'ticket-1',
      {
        message: 'Please help me with this issue.',
      },
    );

    expect(result.message).toBe(
      'Please help me with this issue.',
    );

    expect(messageRepository.create).toHaveBeenCalledWith({
      ticket,
      sender: user,
      message: 'Please help me with this issue.',
    });

    expect(messageRepository.save).toHaveBeenCalledTimes(1);
  });

  it.each([
    TicketStatus.RESOLVED,
    TicketStatus.CLOSED,
  ])(
    'should block customer messages on %s tickets',
    async (status) => {
      const {
        service,
        ticketRepository,
        messageRepository,
      } = setup();

      ticketRepository.findOne.mockResolvedValue({
        id: 'ticket-1',
        status,
      });

      await expect(
        service.createCustomerMessage(
          'user-1',
          'ticket-1',
          {
            message: 'Blocked message',
          },
        ),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(messageRepository.create).not.toHaveBeenCalled();
      expect(messageRepository.save).not.toHaveBeenCalled();
    },
  );

  it('should deny customer messages to another customer ticket', async () => {
    const {
      service,
      ticketRepository,
      messageRepository,
    } = setup(UserRole.CUSTOMER, true, 'customer-2');

    ticketRepository.findOne.mockResolvedValue(null);

    await expect(
      service.createCustomerMessage(
        'customer-2',
        'ticket-1',
        {
          message: 'Unauthorized customer message',
        },
      ),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(ticketRepository.findOne).toHaveBeenCalledWith({
      where: {
        id: 'ticket-1',
        customer: { id: 'customer-2' },
      },
    });

    expect(messageRepository.save).not.toHaveBeenCalled();
  });

  // 4. Conversation isolation

  it.each([
    UserRole.CUSTOMER,
    UserRole.SUPPORT,
  ])(
    'should retrieve authorized conversation for %s',
    async (role) => {
      const {
        service,
        ticketRepository,
        messageRepository,
        messageQuery,
      } = setup(role);

      ticketRepository.findOne.mockResolvedValue({
        id: 'ticket-1',
      });

      const messages = [
        {
          id: 'message-1',
          message: 'Support conversation',
          sender: {
            id: 'user-1',
            fullName: 'Test User',
            role,
          },
        },
      ];

      messageQuery.getMany.mockResolvedValue(messages);

      const result = await service.getTicketMessages(
        'user-1',
        role,
        'ticket-1',
      );

      const ownershipField =
        role === UserRole.CUSTOMER
          ? 'customer'
          : 'assignedTo';

      expect(ticketRepository.findOne).toHaveBeenCalledWith({
        where: {
          id: 'ticket-1',
          [ownershipField]: { id: 'user-1' },
        },
      });

      expect(result).toEqual(messages);

      expect(messageRepository.createQueryBuilder)
        .toHaveBeenCalledWith('message');

      expect(messageQuery.addSelect).toHaveBeenCalledWith([
        'sender.id',
        'sender.fullName',
        'sender.role',
      ]);

      expect(messageQuery.where).toHaveBeenCalledWith(
        'ticket.id = :ticketId',
        { ticketId: 'ticket-1' },
      );

      expect(messageQuery.orderBy).toHaveBeenCalledWith(
        'message.createdAt',
        'ASC',
      );
    },
  );

  it.each([
    UserRole.CUSTOMER,
    UserRole.SUPPORT,
  ])(
    'should deny unauthorized conversation access for %s',
    async (role) => {
      const {
        service,
        ticketRepository,
        messageRepository,
      } = setup(role);

      ticketRepository.findOne.mockResolvedValue(null);

      await expect(
        service.getTicketMessages(
          'user-1',
          role,
          'ticket-1',
        ),
      ).rejects.toBeInstanceOf(NotFoundException);

      const ownershipField =
        role === UserRole.CUSTOMER
          ? 'customer'
          : 'assignedTo';

      expect(ticketRepository.findOne).toHaveBeenCalledWith({
        where: {
          id: 'ticket-1',
          [ownershipField]: { id: 'user-1' },
        },
      });

      expect(
        messageRepository.createQueryBuilder,
      ).not.toHaveBeenCalled();
    },
  );

  it('should deny Admin access to the customer-agent conversation endpoint', async () => {
    const {
      service,
      ticketRepository,
      messageRepository,
    } = setup(UserRole.ADMIN);

    await expect(
      service.getTicketMessages(
        'user-1',
        UserRole.ADMIN,
        'ticket-1',
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(ticketRepository.findOne).not.toHaveBeenCalled();

    expect(
      messageRepository.createQueryBuilder,
    ).not.toHaveBeenCalled();
  });

  it.each([
    UserRole.CUSTOMER,
    UserRole.SUPPORT,
  ])(
    'should deny conversation access for inactive %s',
    async (role) => {
      const {
        service,
        ticketRepository,
        messageRepository,
      } = setup(role, false);

      await expect(
        service.getTicketMessages(
          'user-1',
          role,
          'ticket-1',
        ),
      ).rejects.toBeInstanceOf(ForbiddenException);

      expect(ticketRepository.findOne).not.toHaveBeenCalled();

      expect(
        messageRepository.createQueryBuilder,
      ).not.toHaveBeenCalled();
    },
  );

  // 5. Assigned agent ticket queue and details

  it('should retrieve tickets assigned to the support agent', async () => {
    const { service, ticketQuery } = setup(
      UserRole.SUPPORT,
      true,
      'agent-1',
    );

    const tickets = [
      {
        id: 'ticket-1',
        assignedTo: { id: 'agent-1' },
      },
    ];

    ticketQuery.getMany.mockResolvedValue(tickets);

    const result = await service.getAssignedTickets('agent-1');

    expect(result).toEqual(tickets);

    expect(ticketQuery.innerJoin).toHaveBeenCalledWith(
      'ticket.assignedTo',
      'agent',
      'agent.id = :agentId',
      { agentId: 'agent-1' },
    );

    expect(ticketQuery.orderBy).toHaveBeenCalledWith(
      'ticket.updatedAt',
      'DESC',
    );
  });

  it('should allow the assigned agent to access ticket details', async () => {
    const { service, ticketQuery } = setup(
      UserRole.SUPPORT,
      true,
      'agent-1',
    );

    const ticket = {
      id: 'ticket-1',
      assignedTo: { id: 'agent-1' },
    };

    ticketQuery.getOne.mockResolvedValue(ticket);

    const result = await service.getAssignedTicketById(
      'agent-1',
      'ticket-1',
    );

    expect(result).toEqual(ticket);

    expect(ticketQuery.innerJoin).toHaveBeenCalledWith(
      'ticket.assignedTo',
      'agent',
      'agent.id = :agentId',
      { agentId: 'agent-1' },
    );

    expect(ticketQuery.where).toHaveBeenCalledWith(
      'ticket.id = :ticketId',
      { ticketId: 'ticket-1' },
    );
  });

  it('should deny access to another agent ticket details', async () => {
    const { service, ticketQuery } = setup(
      UserRole.SUPPORT,
      true,
      'agent-2',
    );

    ticketQuery.getOne.mockResolvedValue(null);

    await expect(
      service.getAssignedTicketById(
        'agent-2',
        'ticket-1',
      ),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(ticketQuery.innerJoin).toHaveBeenCalledWith(
      'ticket.assignedTo',
      'agent',
      'agent.id = :agentId',
      { agentId: 'agent-2' },
    );
  });
});
