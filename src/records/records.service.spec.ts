import { Test, TestingModule } from '@nestjs/testing';
import { RecordsService } from './records.service';
import { PrismaService } from '../prisma/prisma.service';
import { RecordStatus } from '@prisma/client';
import { BadRequestException } from '@nestjs/common';
import { jest } from '@jest/globals';

describe('RecordsService', () => {
  let service: RecordsService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RecordsService,
        {
          provide: PrismaService,
          useValue: {
            record: {
              findFirst: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<RecordsService>(RecordsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
  it('should reject a transition from ARCHIVED to DRAFT', async () => {
    (prisma.record.findFirst as jest.Mock).mockResolvedValue({
      id: 'record-1',
      userId: 'user-1',
      status: RecordStatus.ARCHIVED,
    } as never);

    await expect(
      service.updateRecordStatus('user-1', 'record-1', RecordStatus.DRAFT),
    ).rejects.toThrow(BadRequestException);
  });
});
