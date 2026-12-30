import 'reflect-metadata';

import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from 'vitest';

import { ForbiddenException } from '@nestjs/common';
import { Repository } from 'typeorm';

import { SupportService } from './support.service.js';

import {
  SupportTicket,
  TicketStatus,
  TicketPriority,
} from './entities/support-ticket.entity.js';

import {
  SupportMessage,
} from './entities/support-message.entity.js';

import {
  User,
  UserRole,
} from '../users/entities/user.entity.js';

function createQueryBuilder(count: number) {
  return {
    innerJoin: vi.fn().mockReturnThis(),
    leftJoin: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    andWhere: vi.fn().mockReturnThis(),
    getCount: vi.fn().mockResolvedValue(count),
  };
}

describe('SupportService - Dashboard', () => {
  let service: SupportService;

  const ticketRepository = {
    count: vi.fn(),
    createQueryBuilder: vi.fn(),
  };

  const messageRepository = {};

  const userRepository = {
    findOne: vi.fn(),
    count: vi.fn(),
  };

  beforeEach(() => {
    vi.resetAllMocks();

    service = new SupportService(
      ticketRepository as unknown as Repository<SupportTicket>,
      messageRepository as unknown as Repository<SupportMessage>,
      userRepository as unknown as Repository<User>,
    );
  });

  // TEST 1: Admin dashboard statistics

  it('should return correct admin dashboard statistics', async () => {
    userRepository.findOne.mockResolvedValue({
      id: 'admin-1',
      role: UserRole.ADMIN,
      isActive: true,
    });

    const unassignedQuery = createQueryBuilder(2);
    const assignedQuery = createQueryBuilder(8);

    ticketRepository.createQueryBuilder
      .mockReturnValueOnce(unassignedQuery)
      .mockReturnValueOnce(assignedQuery);

    ticketRepository.count
      .mockResolvedValueOnce(10)
      .mockResolvedValueOnce(2)
      .mockResolvedValueOnce(3)
      .mockResolvedValueOnce(2)
      .mockResolvedValueOnce(1)
      .mockResolvedValueOnce(1)
      .mockResolvedValueOnce(1)
      .mockResolvedValueOnce(3)
      .mockResolvedValueOnce(3)
      .mockResolvedValueOnce(2)
      .mockResolvedValueOnce(2);

    userRepository.count.mockResolvedValue(3);

    const result = await service.getAdminDashboard('admin-1');

    expect(result).toEqual({
      totalTickets: 10,
      unassignedTickets: 2,
      assignedTickets: 8,

      openTickets: 2,
      assignedStatusTickets: 3,
      inProgressTickets: 2,
      waitingForCustomerTickets: 1,
      resolvedTickets: 1,
      closedTickets: 1,

      lowPriorityTickets: 3,
      mediumPriorityTickets: 3,
      highPriorityTickets: 2,
      urgentTickets: 2,

      activeSupportAgents: 3,
    });

    expect(ticketRepository.count.mock.calls).toEqual([
      [],
      [{ where: { status: TicketStatus.OPEN } }],
      [{ where: { status: TicketStatus.ASSIGNED } }],
      [{ where: { status: TicketStatus.IN_PROGRESS } }],
      [{ where: { status: TicketStatus.WAITING_FOR_CUSTOMER } }],
      [{ where: { status: TicketStatus.RESOLVED } }],
      [{ where: { status: TicketStatus.CLOSED } }],
      [{ where: { priority: TicketPriority.LOW } }],
      [{ where: { priority: TicketPriority.MEDIUM } }],
      [{ where: { priority: TicketPriority.HIGH } }],
      [{ where: { priority: TicketPriority.URGENT } }],
    ]);

    expect(unassignedQuery.leftJoin).toHaveBeenCalledWith(
      'ticket.assignedTo',
      'agent',
    );

    expect(unassignedQuery.where).toHaveBeenCalledWith(
      'agent.id IS NULL',
    );

    expect(assignedQuery.innerJoin).toHaveBeenCalledWith(
      'ticket.assignedTo',
      'agent',
    );

    expect(userRepository.count).toHaveBeenCalledWith({
      where: {
        role: UserRole.SUPPORT,
        isActive: true,
      },
    });
  });

  // TEST 2: Inactive admin access

  it('should deny dashboard access to an inactive admin', async () => {
    userRepository.findOne.mockResolvedValue({
      id: 'admin-1',
      role: UserRole.ADMIN,
      isActive: false,
    });

    await expect(
      service.getAdminDashboard('admin-1'),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(ticketRepository.count).not.toHaveBeenCalled();

    expect(
      ticketRepository.createQueryBuilder,
    ).not.toHaveBeenCalled();
  });

  // TEST 3: Support agent dashboard statistics

  it('should return statistics only for the assigned support agent', async () => {
    userRepository.findOne.mockResolvedValue({
      id: 'agent-1',
      role: UserRole.SUPPORT,
      isActive: true,
    });

    const queries = [
      createQueryBuilder(5),
      createQueryBuilder(0),
      createQueryBuilder(2),
      createQueryBuilder(1),
      createQueryBuilder(1),
      createQueryBuilder(1),
      createQueryBuilder(0),
      createQueryBuilder(2),
    ];

    for (const query of queries) {
      ticketRepository.createQueryBuilder
        .mockReturnValueOnce(query);
    }

    const result = await service.getAgentDashboard('agent-1');

    expect(result).toEqual({
      totalAssigned: 5,
      openTickets: 0,
      assignedTickets: 2,
      inProgressTickets: 1,
      waitingForCustomerTickets: 1,
      resolvedTickets: 1,
      closedTickets: 0,
      urgentTickets: 2,
    });

    expect(
      ticketRepository.createQueryBuilder,
    ).toHaveBeenCalledTimes(8);

    for (const query of queries) {
      expect(query.innerJoin).toHaveBeenCalledWith(
        'ticket.assignedTo',
        'agent',
        'agent.id = :agentId',
        { agentId: 'agent-1' },
      );
    }

    expect(queries[0].andWhere).not.toHaveBeenCalled();

    const statuses = [
      TicketStatus.OPEN,
      TicketStatus.ASSIGNED,
      TicketStatus.IN_PROGRESS,
      TicketStatus.WAITING_FOR_CUSTOMER,
      TicketStatus.RESOLVED,
      TicketStatus.CLOSED,
    ];

    statuses.forEach((status, index) => {
      expect(
        queries[index + 1].andWhere,
      ).toHaveBeenCalledWith(
        'ticket.status = :status',
        { status },
      );
    });

    expect(queries[7].andWhere).toHaveBeenCalledWith(
      'ticket.priority = :priority',
      { priority: TicketPriority.URGENT },
    );
  });

  // TEST 4: Inactive support agent access

  it('should deny dashboard access to an inactive support agent', async () => {
    userRepository.findOne.mockResolvedValue({
      id: 'agent-1',
      role: UserRole.SUPPORT,
      isActive: false,
    });

    await expect(
      service.getAgentDashboard('agent-1'),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(
      ticketRepository.createQueryBuilder,
    ).not.toHaveBeenCalled();
  });
});