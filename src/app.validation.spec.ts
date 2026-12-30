import 'reflect-metadata';

import {
  describe,
  it,
  expect,
} from 'vitest';

import {
  BadRequestException,
  ValidationPipe,
  ParseUUIDPipe,
} from '@nestjs/common';

import { UpdateStaffDto } from './admin/dto/update-staff.dto.js';
import { UpdateStaffStatusDto } from './admin/dto/update-staff-status.dto.js';

import { CreateTicketDto } from './support/dto/create-ticket.dto.js';
import { CreateMessageDto } from './support/dto/create-message.dto.js';
import { AssignTicketDto } from './support/dto/assign-ticket.dto.js';

import { UpdateTicketStatusDto } from './support/dto/update-ticket-status.dto.js';
import { UpdateTicketPriorityDto } from './support/dto/update-ticket-priority.dto.js';

import {
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from './support/entities/support-ticket.entity.js';

describe('GameVault - API Input Validation', () => {
  const pipe = new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });

  const validUuid =
    '550e8400-e29b-41d4-a716-446655440000';

  const validTicket = {
    subject: 'Payment issue',
    description: 'Game purchase was not completed.',
    category: TicketCategory.GAME,
    priority: TicketPriority.MEDIUM,
  };

  // TEST 1: Staff normalization

  it('should normalize staff name and email', async () => {
    const result = await pipe.transform(
      {
        fullName: '  Test Staff  ',
        email: '  STAFF@Example.com  ',
      },
      {
        type: 'body',
        metatype: UpdateStaffDto,
      },
    );

    expect(result.fullName).toBe('Test Staff');

    expect(result.email).toBe(
      'staff@example.com',
    );
  });

  // TEST 2: Partial update remains optional

  it('should allow omitted staff update fields', async () => {
    const result = await pipe.transform(
      {},
      {
        type: 'body',
        metatype: UpdateStaffDto,
      },
    );

    expect(result).toBeInstanceOf(UpdateStaffDto);
    expect(result.fullName).toBeUndefined();
    expect(result.email).toBeUndefined();
  });

  // TEST 3: Ticket creation validation

  it('should allow and normalize valid ticket input', async () => {
    const result = await pipe.transform(
      {
        ...validTicket,
        subject: '  Payment issue  ',
      },
      {
        type: 'body',
        metatype: CreateTicketDto,
      },
    );

    expect(result.subject).toBe('Payment issue');

    expect(result.priority).toBe(
      TicketPriority.MEDIUM,
    );
  });

  // TEST 4: Message normalization

  it('should trim a valid support message', async () => {
    const result = await pipe.transform(
      {
        message: '  Test reply  ',
      },
      {
        type: 'body',
        metatype: CreateMessageDto,
      },
    );

    expect(result.message).toBe('Test reply');
  });

  // TEST 5: Valid ticket status

  it('should allow a valid assigned ticket status', async () => {
    const result = await pipe.transform(
      {
        status: TicketStatus.IN_PROGRESS,
      },
      {
        type: 'body',
        metatype: UpdateTicketStatusDto,
      },
    );

    expect(result.status).toBe(
      TicketStatus.IN_PROGRESS,
    );
  });

  // TEST 6: Support agent urgent priority

  it('should allow URGENT priority for a priority update', async () => {
    const result = await pipe.transform(
      {
        priority: TicketPriority.URGENT,
      },
      {
        type: 'body',
        metatype: UpdateTicketPriorityDto,
      },
    );

    expect(result.priority).toBe(
      TicketPriority.URGENT,
    );
  });

  // TEST 7: Valid agent assignment

  it('should allow a valid support agent UUID', async () => {
    const result = await pipe.transform(
      {
        supportAgentId: validUuid,
      },
      {
        type: 'body',
        metatype: AssignTicketDto,
      },
    );

    expect(result.supportAgentId).toBe(validUuid);
  });

  // TEST 8: Boolean status validation

  it('should allow false as a valid staff account status', async () => {
    const result = await pipe.transform(
      {
        isActive: false,
      },
      {
        type: 'body',
        metatype: UpdateStaffStatusDto,
      },
    );

    expect(result.isActive).toBe(false);
  });

  // TEST 9-25: Invalid input rejection

  it.each([
    {
      name: 'null staff email',
      dto: UpdateStaffDto,
      payload: { email: null },
    },
    {
      name: 'blank staff email',
      dto: UpdateStaffDto,
      payload: { email: '   ' },
    },
    {
      name: 'invalid staff email',
      dto: UpdateStaffDto,
      payload: { email: 'invalid-email' },
    },
    {
      name: 'null staff name',
      dto: UpdateStaffDto,
      payload: { fullName: null },
    },
    {
      name: 'blank staff name',
      dto: UpdateStaffDto,
      payload: { fullName: '   ' },
    },
    {
      name: 'too short staff name',
      dto: UpdateStaffDto,
      payload: { fullName: 'A' },
    },
    {
      name: 'unauthorized role update',
      dto: UpdateStaffDto,
      payload: { role: 'ADMIN' },
    },
    {
      name: 'string account status',
      dto: UpdateStaffStatusDto,
      payload: { isActive: 'false' },
    },
    {
      name: 'missing account status',
      dto: UpdateStaffStatusDto,
      payload: {},
    },
    {
      name: 'invalid support agent ID',
      dto: AssignTicketDto,
      payload: {
        supportAgentId: 'invalid-id',
      },
    },
    {
      name: 'customer URGENT priority',
      dto: CreateTicketDto,
      payload: {
        ...validTicket,
        priority: TicketPriority.URGENT,
      },
    },
    {
      name: 'blank ticket subject',
      dto: CreateTicketDto,
      payload: {
        ...validTicket,
        subject: '   ',
      },
    },
    {
      name: 'ticket subject longer than 200 characters',
      dto: CreateTicketDto,
      payload: {
        ...validTicket,
        subject: 'A'.repeat(201),
      },
    },
    {
      name: 'blank support message',
      dto: CreateMessageDto,
      payload: {
        message: '   ',
      },
    },
    {
      name: 'direct OPEN status update',
      dto: UpdateTicketStatusDto,
      payload: {
        status: TicketStatus.OPEN,
      },
    },
    {
      name: 'invalid ticket priority',
      dto: UpdateTicketPriorityDto,
      payload: {
        priority: 'CRITICAL',
      },
    },
    {
      name: 'unauthorized sender override',
      dto: CreateMessageDto,
      payload: {
        message: 'Test message',
        senderId: validUuid,
      },
    },
  ])(
    'should reject $name',
    async ({ dto, payload }) => {
      await expect(
        pipe.transform(payload, {
          type: 'body',
          metatype: dto,
        }),
      ).rejects.toBeInstanceOf(
        BadRequestException,
      );
    },
  );

  // TEST 26: Valid route UUID

  it('should accept a valid route UUID', async () => {
    const uuidPipe = new ParseUUIDPipe();

    const result = await uuidPipe.transform(
      validUuid,
      {
        type: 'param',
        data: 'id',
      },
    );

    expect(result).toBe(validUuid);
  });

  // TEST 27: Invalid route UUID

  it('should reject an invalid route UUID', async () => {
    const uuidPipe = new ParseUUIDPipe();

    await expect(
      uuidPipe.transform(
        'not-a-valid-uuid',
        {
          type: 'param',
          data: 'id',
        },
      ),
    ).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});