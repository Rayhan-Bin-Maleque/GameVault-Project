import 'reflect-metadata';

import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from 'vitest';

import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';

import { GamesService } from './games.service.js';
import { Games } from './entities/game.entity.js';
import { Category } from '../categories/entities/category.entity.js';
import { User } from '../users/entities/user.entity.js';

describe('GamesService - Publisher Management', () => {
  let service: GamesService;

  const gamesRepository = {
    find: vi.fn(),
    findOne: vi.fn(),
    save: vi.fn(),
    merge: vi.fn(),
  };

  const categoryRepository = {
    find: vi.fn(),
  };

  const userRepository = {
    findOne: vi.fn(),
  };

  function createGame(isActive = true) {
    return {
      id: 'game-1',
      title: 'Test Game',
      description: 'Test game description',
      price: 29.99,
      imageUrl: null,
      releaseDate: new Date('2026-01-01'),
      createdAt: new Date('2026-01-01'),
      updatedAt: new Date('2026-01-01'),
      isActive,

      publisher: {
        id: 'publisher-1',
        fullName: 'Test Publisher',
      },

      categories: [
        {
          id: 'category-1',
          name: 'Action',
        },
      ],
    };
  }

  beforeEach(() => {
    vi.resetAllMocks();

    service = new GamesService(
      gamesRepository as unknown as Repository<Games>,
      categoryRepository as unknown as Repository<Category>,
      userRepository as unknown as Repository<User>,
    );

    userRepository.findOne.mockResolvedValue({
      id: 'publisher-1',
      fullName: 'Test Publisher',
    });

    gamesRepository.save.mockImplementation(
      async (game) => game,
    );
  });

  // TEST 1: Publisher dashboard data

  it('should retrieve both published and hidden games belonging to the publisher', async () => {
    gamesRepository.find.mockResolvedValue([
      createGame(true),
      {
        ...createGame(false),
        id: 'game-2',
        title: 'Hidden Game',
      },
    ]);

    const result = await service.findAllGames(
      'publisher-1',
    );

    expect(result.games).toHaveLength(2);

    expect(
      result.games.filter((game) => game.isActive),
    ).toHaveLength(1);

    expect(
      result.games.filter((game) => !game.isActive),
    ).toHaveLength(1);

    expect(gamesRepository.find).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          publisher: {
            id: 'publisher-1',
          },
        },
      }),
    );
  });

  // TEST 2: Empty publisher dashboard

  it('should return an empty list when the publisher has no games', async () => {
    gamesRepository.find.mockResolvedValue([]);

    const result = await service.findAllGames(
      'publisher-1',
    );

    expect(result.games).toEqual([]);
  });

  // TEST 3: Publisher reads own hidden game

  it('should allow a publisher to retrieve their own hidden game', async () => {
    gamesRepository.findOne.mockResolvedValue(
      createGame(false),
    );

    const result = await service.findOneGame(
      'game-1',
      'publisher-1',
    );

    expect(result.game.id).toBe('game-1');
    expect(result.game.isActive).toBe(false);

    expect(result.game.categories).toEqual([
      'Action',
    ]);

    expect(
      gamesRepository.findOne,
    ).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 'game-1',
          publisher: {
            id: 'publisher-1',
          },
        },
      }),
    );
  });

  // TEST 4: Unauthorized private game access

  it('should deny access to another publisher game', async () => {
    gamesRepository.findOne.mockResolvedValue(null);

    await expect(
      service.findOneGame(
        'game-1',
        'publisher-2',
      ),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(
      gamesRepository.findOne,
    ).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 'game-1',
          publisher: {
            id: 'publisher-2',
          },
        },
      }),
    );
  });

  // TEST 5: Unauthorized game update

  it('should deny updating another publisher game', async () => {
    gamesRepository.findOne.mockResolvedValue(null);

    await expect(
      service.updateGame(
        'game-1',
        {
          title: 'Unauthorized change',
        },
        'publisher-2',
      ),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(
      gamesRepository.findOne,
    ).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 'game-1',
          publisher: {
            id: 'publisher-2',
          },
        },
      }),
    );

    expect(
      gamesRepository.merge,
    ).not.toHaveBeenCalled();

    expect(
      gamesRepository.save,
    ).not.toHaveBeenCalled();
  });

  // TEST 6: Unauthorized visibility update

  it('should deny changing another publisher game visibility', async () => {
    gamesRepository.findOne.mockResolvedValue(null);

    await expect(
      service.updateGameStatus(
        'game-1',
        'publisher-2',
        false,
      ),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(
      gamesRepository.findOne,
    ).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 'game-1',
          publisher: {
            id: 'publisher-2',
          },
        },
      }),
    );

    expect(
      gamesRepository.save,
    ).not.toHaveBeenCalled();
  });

  // TEST 7 and 8: Game activation and deactivation

  it.each([true, false])(
    'should update the publisher own game visibility to %s',
    async (isActive) => {
      gamesRepository.findOne.mockResolvedValue(
        createGame(!isActive),
      );

      const result = await service.updateGameStatus(
        'game-1',
        'publisher-1',
        isActive,
      );

      expect(result.game.isActive).toBe(isActive);

      expect(
        gamesRepository.findOne,
      ).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            id: 'game-1',
            publisher: {
              id: 'publisher-1',
            },
          },
        }),
      );

      expect(
        gamesRepository.save,
      ).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'game-1',
          isActive,
        }),
      );
    },
  );

  // TEST 9: Public marketplace listing

  it('should retrieve only active games for the public marketplace', async () => {
    gamesRepository.find.mockResolvedValue([
      createGame(true),
    ]);

    const result =
      await service.findAllPublicGames();

    expect(result.games).toHaveLength(1);

    expect(
      gamesRepository.find,
    ).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          isActive: true,
        },
      }),
    );
  });

  // TEST 10: Hidden game public access

  it('should prevent public access to a hidden game', async () => {
    gamesRepository.findOne.mockResolvedValue(null);

    await expect(
      service.findPublicGameById('game-1'),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(
      gamesRepository.findOne,
    ).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 'game-1',
          isActive: true,
        },
      }),
    );
  });
});