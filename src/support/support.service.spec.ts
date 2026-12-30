
import 'reflect-metadata';
import { describe, expect, it, vi } from 'vitest';
import {
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import type { Repository } from 'typeorm';

import { SupportService } from './support.service.js';
import {
  TicketStatus,
  TicketPriority,
  type SupportTicket,
} from './entities/support-ticket.entity.js';
import type { SupportMessage } from './entities/support-message.entity.js';
import {
  UserRole,
  type User,
} from '../users/entities/user.entity.js';

describe('SupportService', () => {
  function setup(
    userId: string,
    role: UserRole = UserRole.CUSTOMER,
    isActive = true,
  ) {
    const userRepository = {
      findOne: vi.fn().mockResolvedValue({
        id: userId,
        role,
        isActive,
      }),
    };

    const ticketRepository = {
      findOne: vi.fn(),
      save: vi.fn((ticket: SupportTicket) =>
        Promise.resolve(ticket),
      ),
    };

    const messageRepository = {
      create: vi.fn(),
      save: vi.fn(),
    };

    const service = new SupportService(
      ticketRepository as unknown as Repository<SupportTicket>,
      messageRepository as unknown as Repository<SupportMessage>,
      userRepository as unknown as Repository<User>,
    );

    return {
      service,
      userRepository,
      ticketRepository,
      messageRepository,
    };
  }

  // 1. Customer ticket ownership

  it('should allow a customer to access their own ticket', async () => {
    const { service, ticketRepository } = setup('customer-1');

    const ticket = {
      id: 'ticket-1',
      customer: { id: 'customer-1' },
    };

    ticketRepository.findOne.mockResolvedValue(ticket);

    const result = await service.getMyTicketById(
      'customer-1',
      'ticket-1',
    );

    expect(result).toEqual(ticket);

    expect(ticketRepository.findOne).toHaveBeenCalledWith({
      where: {
        id: 'ticket-1',
        customer: { id: 'customer-1' },
      },
    });
  });

  it('should deny access to another customer ticket', async () => {
    const { service, ticketRepository } = setup('customer-2');

    ticketRepository.findOne.mockResolvedValue(null);

    await expect(
      service.getMyTicketById('customer-2', 'ticket-1'),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(ticketRepository.findOne).toHaveBeenCalledWith({
      where: {
        id: 'ticket-1',
        customer: { id: 'customer-2' },
      },
    });
  });

  // 2. Support agent authorization

  it('should allow the assigned agent to reply', async () => {
    const {
      service,
      ticketRepository,
      messageRepository,
    } = setup('agent-1', UserRole.SUPPORT);

    const ticket = {
      id: 'ticket-1',
      status: TicketStatus.ASSIGNED,
      assignedTo: { id: 'agent-1' },
    };

    const draft = {
      message: 'How can I help you?',
    };

    const savedMessage = {
      id: 'message-1',
      ...draft,
    };

    ticketRepository.findOne.mockResolvedValue(ticket);
    messageRepository.create.mockReturnValue(draft);
    messageRepository.save.mockResolvedValue(savedMessage);

    const result = await service.createAgentReply(
      'agent-1',
      'ticket-1',
      draft,
    );

    expect(result).toEqual(savedMessage);

    expect(ticketRepository.findOne).toHaveBeenCalledWith({
      where: {
        id: 'ticket-1',
        assignedTo: { id: 'agent-1' },
      },
    });

    expect(messageRepository.create).toHaveBeenCalledWith({
      ticket,
      sender: {
        id: 'agent-1',
        role: UserRole.SUPPORT,
        isActive: true,
      },
      message: draft.message,
    });

    expect(messageRepository.save).toHaveBeenCalledWith(draft);
  });

  it('should deny reply from an unassigned agent', async () => {
    const {
      service,
      ticketRepository,
      messageRepository,
    } = setup('agent-2', UserRole.SUPPORT);

    ticketRepository.findOne.mockResolvedValue(null);

    await expect(
      service.createAgentReply('agent-2', 'ticket-1', {
        message: 'Unauthorized reply',
      }),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(ticketRepository.findOne).toHaveBeenCalledWith({
      where: {
        id: 'ticket-1',
        assignedTo: { id: 'agent-2' },
      },
    });

    expect(messageRepository.create).not.toHaveBeenCalled();
    expect(messageRepository.save).not.toHaveBeenCalled();
  });

  it('should deny reply from an inactive agent', async () => {
    const {
      service,
      ticketRepository,
      messageRepository,
    } = setup('agent-1', UserRole.SUPPORT, false);

    await expect(
      service.createAgentReply('agent-1', 'ticket-1', {
        message: 'Inactive agent reply',
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(ticketRepository.findOne).not.toHaveBeenCalled();
    expect(messageRepository.create).not.toHaveBeenCalled();
    expect(messageRepository.save).not.toHaveBeenCalled();
  });

  // 3. Ticket status transitions

  const allowedActiveStatuses = [
    TicketStatus.ASSIGNED,
    TicketStatus.IN_PROGRESS,
    TicketStatus.WAITING_FOR_CUSTOMER,
    TicketStatus.RESOLVED,
    TicketStatus.CLOSED,
  ];

  const allowedTransitions: Record<TicketStatus, TicketStatus[]> = {
    [TicketStatus.OPEN]: allowedActiveStatuses,
    [TicketStatus.ASSIGNED]: allowedActiveStatuses,
    [TicketStatus.IN_PROGRESS]: allowedActiveStatuses,
    [TicketStatus.WAITING_FOR_CUSTOMER]: allowedActiveStatuses,
    [TicketStatus.RESOLVED]: [
      TicketStatus.RESOLVED,
      TicketStatus.CLOSED,
    ],
    [TicketStatus.CLOSED]: [],
  };

  const statuses = Object.values(TicketStatus);

  const statusCases = statuses.flatMap((from) =>
    statuses.map((to) => ({
      from,
      to,
      allowed: allowedTransitions[from].includes(to),
    })),
  );

  it.each(statusCases)(
    'status transition $from -> $to (allowed: $allowed)',
    async ({ from, to, allowed }) => {
      const { service, ticketRepository } = setup(
        'agent-1',
        UserRole.SUPPORT,
      );

      const previousResolvedAt =
        from === TicketStatus.RESOLVED
          ? new Date('2026-12-20T10:00:00Z')
          : null;

      const ticket = {
        id: 'ticket-1',
        status: from,
        assignedTo: { id: 'agent-1' },
        resolvedAt: previousResolvedAt,
      };

      ticketRepository.findOne.mockResolvedValue(ticket);

      if (allowed) {
        const result = await service.updateTicketStatus(
          'agent-1',
          'ticket-1',
          { status: to },
        );

        expect(result.status).toBe(to);
        expect(ticketRepository.save).toHaveBeenCalledTimes(1);

        if (to === TicketStatus.RESOLVED) {
          expect(result.resolvedAt).toBeInstanceOf(Date);
        }

        if (previousResolvedAt) {
          expect(result.resolvedAt).toEqual(previousResolvedAt);
        }
      } else {
        await expect(
          service.updateTicketStatus(
            'agent-1',
            'ticket-1',
            { status: to },
          ),
        ).rejects.toBeInstanceOf(BadRequestException);

        expect(ticket.status).toBe(from);
        expect(ticketRepository.save).not.toHaveBeenCalled();
      }

      expect(ticketRepository.findOne).toHaveBeenCalledWith({
        where: {
          id: 'ticket-1',
          assignedTo: { id: 'agent-1' },
        },
      });
    },
  );

  // 4. Ticket priority updates

  it.each(Object.values(TicketPriority))(
    'should allow updating active ticket priority to %s',
    async (priority) => {
      const { service, ticketRepository } = setup(
        'agent-1',
        UserRole.SUPPORT,
      );

      const ticket = {
        id: 'ticket-1',
        status: TicketStatus.IN_PROGRESS,
        priority: TicketPriority.LOW,
        assignedTo: { id: 'agent-1' },
      };

      ticketRepository.findOne.mockResolvedValue(ticket);

      const result = await service.updateTicketPriority(
        'agent-1',
        'ticket-1',
        { priority },
      );

      expect(result.priority).toBe(priority);
      expect(ticketRepository.save).toHaveBeenCalledTimes(1);
    },
  );

  it.each([
    TicketStatus.RESOLVED,
    TicketStatus.CLOSED,
  ])(
    'should block priority changes on %s tickets',
    async (status) => {
      const { service, ticketRepository } = setup(
        'agent-1',
        UserRole.SUPPORT,
      );

      ticketRepository.findOne.mockResolvedValue({
        id: 'ticket-1',
        status,
        priority: TicketPriority.LOW,
        assignedTo: { id: 'agent-1' },
      });

      await expect(
        service.updateTicketPriority(
          'agent-1',
          'ticket-1',
          { priority: TicketPriority.URGENT },
        ),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(ticketRepository.save).not.toHaveBeenCalled();
    },
  );

  // 5. Resolved and closed ticket restrictions

  it.each([
    TicketStatus.RESOLVED,
    TicketStatus.CLOSED,
  ])(
    'should block agent replies on %s tickets',
    async (status) => {
      const {
        service,
        ticketRepository,
        messageRepository,
      } = setup('agent-1', UserRole.SUPPORT);

      ticketRepository.findOne.mockResolvedValue({
        id: 'ticket-1',
        status,
        assignedTo: { id: 'agent-1' },
      });

      await expect(
        service.createAgentReply(
          'agent-1',
          'ticket-1',
          { message: 'Blocked reply' },
        ),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(messageRepository.create).not.toHaveBeenCalled();
      expect(messageRepository.save).not.toHaveBeenCalled();
    },
  );

  // 6. Unauthorized status and priority updates

  it('should deny status updates from an unassigned agent', async () => {
    const { service, ticketRepository } = setup(
      'agent-2',
      UserRole.SUPPORT,
    );

    ticketRepository.findOne.mockResolvedValue(null);

    await expect(
      service.updateTicketStatus(
        'agent-2',
        'ticket-1',
        { status: TicketStatus.RESOLVED },
      ),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(ticketRepository.findOne).toHaveBeenCalledWith({
      where: {
        id: 'ticket-1',
        assignedTo: { id: 'agent-2' },
      },
    });

    expect(ticketRepository.save).not.toHaveBeenCalled();
  });

  it('should deny priority updates from an unassigned agent', async () => {
    const { service, ticketRepository } = setup(
      'agent-2',
      UserRole.SUPPORT,
    );

    ticketRepository.findOne.mockResolvedValue(null);

    await expect(
      service.updateTicketPriority(
        'agent-2',
        'ticket-1',
        { priority: TicketPriority.URGENT },
      ),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(ticketRepository.findOne).toHaveBeenCalledWith({
      where: {
        id: 'ticket-1',
        assignedTo: { id: 'agent-2' },
      },
    });

    expect(ticketRepository.save).not.toHaveBeenCalled();
  });

  // 7. Admin ticket assignment

  const admin = {
    id: 'admin-1',
    role: UserRole.ADMIN,
    isActive: true,
  };

  const activeAgent = {
    id: 'agent-1',
    role: UserRole.SUPPORT,
    isActive: true,
  };

  function setupAssignment(
    target: typeof activeAgent | null = activeAgent,
  ) {
    const context = setup('admin-1', UserRole.ADMIN);

    context.userRepository.findOne
      .mockResolvedValueOnce(admin)
      .mockResolvedValueOnce(target);

    return context;
  }

  it.each([
    TicketStatus.OPEN,
    TicketStatus.IN_PROGRESS,
  ])(
    'should allow Admin to assign or reassign a %s ticket',
    async (status) => {
      const { service, ticketRepository, userRepository } =
        setupAssignment();

      ticketRepository.findOne.mockResolvedValue({
        id: 'ticket-1',
        status,
        assignedTo:
          status === TicketStatus.OPEN
            ? null
            : { id: 'agent-2' },
        resolvedAt: null,
      });

      const result = await service.assignTicket(
        'admin-1',
        'ticket-1',
        { supportAgentId: 'agent-1' },
      );

      expect(result.status).toBe(TicketStatus.ASSIGNED);
      expect(result.assignedTo).toEqual(activeAgent);
      expect(result.resolvedAt).toBeNull();

      expect(ticketRepository.save).toHaveBeenCalledTimes(1);
      expect(userRepository.findOne).toHaveBeenCalledTimes(2);
    },
  );

  it.each([
    { role: UserRole.SUPPORT, isActive: false },
    { role: UserRole.PUBLISHER, isActive: true },
    { role: UserRole.CUSTOMER, isActive: true },
  ])(
    'should reject agent assignment to $role (active: $isActive)',
    async ({ role, isActive }) => {
      const { service, ticketRepository } = setupAssignment({
        id: 'agent-1',
        role,
        isActive,
      });

      ticketRepository.findOne.mockResolvedValue({
        id: 'ticket-1',
        status: TicketStatus.OPEN,
        assignedTo: null,
      });

      await expect(
        service.assignTicket(
          'admin-1',
          'ticket-1',
          { supportAgentId: 'agent-1' },
        ),
      ).rejects.toBeInstanceOf(ForbiddenException);

      expect(ticketRepository.save).not.toHaveBeenCalled();
    },
  );

  it('should reject assignment to a missing support agent', async () => {
    const { service, ticketRepository } = setupAssignment(null);

    ticketRepository.findOne.mockResolvedValue({
      id: 'ticket-1',
      status: TicketStatus.OPEN,
    });

    await expect(
      service.assignTicket(
        'admin-1',
        'ticket-1',
        { supportAgentId: 'agent-1' },
      ),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(ticketRepository.save).not.toHaveBeenCalled();
  });

  it.each([
    { role: UserRole.ADMIN, isActive: false },
    { role: UserRole.CUSTOMER, isActive: true },
  ])(
    'should reject ticket assignment by $role (active: $isActive)',
    async ({ role, isActive }) => {
      const { service, ticketRepository } = setup(
        'user-1',
        role,
        isActive,
      );

      await expect(
        service.assignTicket(
          'user-1',
          'ticket-1',
          { supportAgentId: 'agent-1' },
        ),
      ).rejects.toBeInstanceOf(ForbiddenException);

      expect(ticketRepository.findOne).not.toHaveBeenCalled();
      expect(ticketRepository.save).not.toHaveBeenCalled();
    },
  );

  it('should reject assignment of a missing ticket', async () => {
    const { service, ticketRepository } = setupAssignment();

    ticketRepository.findOne.mockResolvedValue(null);

    await expect(
      service.assignTicket(
        'admin-1',
        'ticket-1',
        { supportAgentId: 'agent-1' },
      ),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(ticketRepository.save).not.toHaveBeenCalled();
  });

  it.each([
    TicketStatus.RESOLVED,
    TicketStatus.CLOSED,
  ])(
    'should reject assignment of a %s ticket',
    async (status) => {
      const { service, ticketRepository, userRepository } =
        setupAssignment();

      ticketRepository.findOne.mockResolvedValue({
        id: 'ticket-1',
        status,
      });

      await expect(
        service.assignTicket(
          'admin-1',
          'ticket-1',
          { supportAgentId: 'agent-1' },
        ),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(ticketRepository.save).not.toHaveBeenCalled();
      expect(userRepository.findOne).toHaveBeenCalledTimes(1);
    },
  );

  // 8. Customer reopening workflow

  it('should record reopening request for a resolved ticket', async () => {
    const { service, ticketRepository } = setup('customer-1');

    const resolvedAt = new Date('2026-12-20T10:00:00Z');

    ticketRepository.findOne.mockResolvedValue({
      id: 'ticket-1',
      status: TicketStatus.RESOLVED,
      customer: { id: 'customer-1' },
      resolvedAt,
      reopenRequestedAt: null,
    });

    const result = await service.requestReopenTicket(
      'customer-1',
      'ticket-1',
    );

    expect(result.status).toBe(TicketStatus.RESOLVED);
    expect(result.reopenRequestedAt).toBeInstanceOf(Date);
    expect(result.resolvedAt).toEqual(resolvedAt);

    expect(ticketRepository.findOne).toHaveBeenCalledWith({
      where: {
        id: 'ticket-1',
        customer: { id: 'customer-1' },
      },
    });

    expect(ticketRepository.save).toHaveBeenCalledTimes(1);
  });

  it('should reject a duplicate reopening request', async () => {
    const { service, ticketRepository } = setup('customer-1');

    ticketRepository.findOne.mockResolvedValue({
      id: 'ticket-1',
      status: TicketStatus.RESOLVED,
      customer: { id: 'customer-1' },
      reopenRequestedAt: new Date(),
    });

    await expect(
      service.requestReopenTicket(
        'customer-1',
        'ticket-1',
      ),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(ticketRepository.save).not.toHaveBeenCalled();
  });

  it('should reject reopening another customer ticket', async () => {
    const { service, ticketRepository } = setup('customer-2');

    ticketRepository.findOne.mockResolvedValue(null);

    await expect(
      service.requestReopenTicket(
        'customer-2',
        'ticket-1',
      ),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(ticketRepository.findOne).toHaveBeenCalledWith({
      where: {
        id: 'ticket-1',
        customer: { id: 'customer-2' },
      },
    });

    expect(ticketRepository.save).not.toHaveBeenCalled();
  });

  it.each(
    statuses.filter(
      (status) => status !== TicketStatus.RESOLVED,
    ),
  )(
    'should reject reopening a %s ticket',
    async (status) => {
      const { service, ticketRepository } = setup('customer-1');

      ticketRepository.findOne.mockResolvedValue({
        id: 'ticket-1',
        status,
        customer: { id: 'customer-1' },
        reopenRequestedAt: null,
      });

      await expect(
        service.requestReopenTicket(
          'customer-1',
          'ticket-1',
        ),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(ticketRepository.save).not.toHaveBeenCalled();
    },
  );

  it('should reject reopening by an inactive customer', async () => {
    const { service, ticketRepository } = setup(
      'customer-1',
      UserRole.CUSTOMER,
      false,
    );

    await expect(
      service.requestReopenTicket(
        'customer-1',
        'ticket-1',
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(ticketRepository.findOne).not.toHaveBeenCalled();
    expect(ticketRepository.save).not.toHaveBeenCalled();
  });
});
