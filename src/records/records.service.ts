import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { BadRequestException } from '@nestjs/common';
import { RecordStatus } from '@prisma/client';

@Injectable()
export class RecordsService {
  constructor(private readonly prisma: PrismaService) {}

  async createRecord(userId: string, title: string, content: string) {
    return this.prisma.$transaction(async (tx) => {
      const record = await tx.record.create({
        data: {
          title,
          content,
          userId,
        },
      });

      await tx.auditLog.create({
        data: {
          action: 'Record created',
          userId,
          recordId: record.id,
        },
      });

      return record;
    });
  }

  async getMyRecords(
    userId: string,
    search?: string,
    status?: RecordStatus,
    page = 1,
    limit = 10,
  ) {
    const skip = (page - 1) * limit;
    const trimmedSearch = search?.trim();

    const where = {
      userId,

      ...(status
        ? {
            status,
          }
        : {}),

      ...(search
        ? {
            OR: [
              {
                title: {
                  contains: search,
                  mode: 'insensitive' as const,
                },
              },
              {
                content: {
                  contains: search,
                  mode: 'insensitive' as const,
                },
              },
            ],
          }
        : {}),
      ...(trimmedSearch
        ? {
            OR: [
              {
                title: {
                  contains: trimmedSearch,
                  mode: 'insensitive' as const,
                },
              },
              {
                content: {
                  contains: trimmedSearch,
                  mode: 'insensitive' as const,
                },
              },
            ],
          }
        : {}),
    };

    const [records, total] = await Promise.all([
      this.prisma.record.findMany({
        where,
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),

      this.prisma.record.count({
        where,
      }),
    ]);

    return {
      data: records,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }
  async updateRecord(
    userId: string,
    recordId: string,
    title?: string,
    content?: string,
  ) {
    const record = await this.prisma.record.findFirst({
      where: {
        id: recordId,
        userId,
      },
    });

    if (!record) {
      throw new NotFoundException('Record not found');
    }

    const [updatedRecord] = await this.prisma.$transaction([
      this.prisma.record.update({
        where: {
          id: recordId,
        },
        data: {
          title,
          content,
        },
      }),

      this.prisma.auditLog.create({
        data: {
          action: 'Record updated',
          userId,
          recordId,
        },
      }),
    ]);

    return updatedRecord;
  }

  async deleteRecord(userId: string, recordId: string) {
    const record = await this.prisma.record.findFirst({
      where: {
        id: recordId,
        userId,
      },
    });

    if (!record) {
      throw new NotFoundException('Record not found');
    }

    return this.prisma.record.delete({
      where: {
        id: recordId,
      },
    });
  }

  async getAllRecordsForAdmin() {
    return this.prisma.record.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async updateRecordStatus(
    userId: string,
    recordId: string,
    newStatus: RecordStatus,
  ) {
    const record = await this.prisma.record.findFirst({
      where: {
        id: recordId,
        userId,
      },
    });

    if (!record) {
      throw new NotFoundException('Record not found');
    }
    const oldStatus = record.status;

    const validTransitions: Record<RecordStatus, RecordStatus[]> = {
      DRAFT: [RecordStatus.ACTIVE],
      ACTIVE: [RecordStatus.ARCHIVED],
      ARCHIVED: [],
    };

    const allowedStatuses = validTransitions[record.status];

    if (!allowedStatuses.includes(newStatus)) {
      throw new BadRequestException(
        `Cannot change status from ${record.status} to ${newStatus}`,
      );
    }

    const [updatedRecord] = await this.prisma.$transaction([
      this.prisma.record.update({
        where: {
          id: recordId,
          userId,
          status: oldStatus,
        },
        data: {
          status: newStatus,
        },
      }),

      this.prisma.auditLog.create({
        data: {
          action: `Status changed from ${oldStatus} to ${newStatus}`,
          userId,
          recordId,
        },
      }),
    ]);

    return updatedRecord;
  }

  async getRecordAuditLogs(userId: string, recordId: string) {
    const record = await this.prisma.record.findFirst({
      where: {
        id: recordId,
        userId,
      },
    });

    if (!record) {
      throw new NotFoundException('Record not found');
    }

    return this.prisma.auditLog.findMany({
      where: {
        recordId,
        userId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
