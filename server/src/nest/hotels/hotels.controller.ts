import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import type { User } from '../../types';
import { HotelsService } from './hotels.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';

function rethrow(err: unknown): never {
  const e = err as Error & { status?: number };
  throw new HttpException({ error: e.message || 'Error' }, e.status || 500);
}

@Controller('api/hotels')
@UseGuards(JwtAuthGuard)
export class HotelsController {
  constructor(private readonly hotels: HotelsService) {}

  @Get('plans')
  listPlans(@CurrentUser() user: User) {
    return { plans: this.hotels.listPlans(user.id) };
  }

  @Post('plans')
  createPlan(@CurrentUser() user: User, @Body() body: Record<string, unknown>) {
    try {
      const plan = this.hotels.createPlan(user.id, {
        title: String(body.title || ''),
        destination: body.destination != null ? String(body.destination) : undefined,
        check_in: body.check_in != null ? String(body.check_in) : undefined,
        check_out: body.check_out != null ? String(body.check_out) : undefined,
        guests: body.guests != null ? Number(body.guests) : undefined,
        rooms: body.rooms != null ? Number(body.rooms) : undefined,
        budget_max: body.budget_max != null ? Number(body.budget_max) : undefined,
        currency: body.currency != null ? String(body.currency) : undefined,
        notes: body.notes != null ? String(body.notes) : undefined,
        trip_id: body.trip_id != null ? Number(body.trip_id) : undefined,
      });
      return { plan };
    } catch (err) {
      rethrow(err);
    }
  }

  @Get('plans/:planId')
  getPlan(@CurrentUser() user: User, @Param('planId', ParseIntPipe) planId: number) {
    try {
      return { plan: this.hotels.getPlan(user.id, planId) };
    } catch (err) {
      rethrow(err);
    }
  }

  @Put('plans/:planId')
  @Patch('plans/:planId')
  updatePlan(
    @CurrentUser() user: User,
    @Param('planId', ParseIntPipe) planId: number,
    @Body() body: Record<string, unknown>,
  ) {
    try {
      const data: Record<string, unknown> = {};
      for (const key of [
        'title',
        'destination',
        'check_in',
        'check_out',
        'guests',
        'rooms',
        'budget_max',
        'currency',
        'notes',
        'status',
        'trip_id',
      ]) {
        if (body[key] !== undefined) data[key] = body[key];
      }
      return { plan: this.hotels.updatePlan(user.id, planId, data as never) };
    } catch (err) {
      rethrow(err);
    }
  }

  @Delete('plans/:planId')
  deletePlan(@CurrentUser() user: User, @Param('planId', ParseIntPipe) planId: number) {
    try {
      this.hotels.deletePlan(user.id, planId);
      return { success: true };
    } catch (err) {
      rethrow(err);
    }
  }

  @Get('plans/:planId/options')
  listOptions(@CurrentUser() user: User, @Param('planId', ParseIntPipe) planId: number) {
    try {
      return { options: this.hotels.listOptions(user.id, planId) };
    } catch (err) {
      rethrow(err);
    }
  }

  @Post('plans/:planId/options')
  createOption(
    @CurrentUser() user: User,
    @Param('planId', ParseIntPipe) planId: number,
    @Body() body: Record<string, unknown>,
  ) {
    try {
      const option = this.hotels.createOption(user.id, planId, {
        name: String(body.name || ''),
        ...(body as never),
      });
      return { option };
    } catch (err) {
      rethrow(err);
    }
  }

  @Put('options/:optionId')
  @Patch('options/:optionId')
  updateOption(
    @CurrentUser() user: User,
    @Param('optionId', ParseIntPipe) optionId: number,
    @Body() body: Record<string, unknown>,
  ) {
    try {
      return { option: this.hotels.updateOption(user.id, optionId, body as never) };
    } catch (err) {
      rethrow(err);
    }
  }

  @Delete('options/:optionId')
  deleteOption(@CurrentUser() user: User, @Param('optionId', ParseIntPipe) optionId: number) {
    try {
      this.hotels.deleteOption(user.id, optionId);
      return { success: true };
    } catch (err) {
      rethrow(err);
    }
  }

  @Post('options/:optionId/vote')
  vote(
    @CurrentUser() user: User,
    @Param('optionId', ParseIntPipe) optionId: number,
    @Body() body: { score?: number; comment?: string },
  ) {
    try {
      const vote = this.hotels.upsertVote(user.id, optionId, Number(body.score), body.comment);
      return { vote };
    } catch (err) {
      rethrow(err);
    }
  }

  @Get('options/:optionId/votes')
  listVotes(@CurrentUser() user: User, @Param('optionId', ParseIntPipe) optionId: number) {
    try {
      return { votes: this.hotels.listVotes(user.id, optionId) };
    } catch (err) {
      rethrow(err);
    }
  }

  @Get('plans/:planId/members')
  listMembers(@CurrentUser() user: User, @Param('planId', ParseIntPipe) planId: number) {
    try {
      return { members: this.hotels.listMembers(user.id, planId) };
    } catch (err) {
      rethrow(err);
    }
  }

  @Post('plans/:planId/members')
  addMember(
    @CurrentUser() user: User,
    @Param('planId', ParseIntPipe) planId: number,
    @Body() body: { user_id?: number; role?: string },
  ) {
    try {
      if (!body.user_id) throw Object.assign(new Error('user_id required'), { status: 400 });
      this.hotels.addMember(user.id, planId, Number(body.user_id), body.role);
      return { members: this.hotels.listMembers(user.id, planId) };
    } catch (err) {
      rethrow(err);
    }
  }

  @Delete('plans/:planId/members/:targetUserId')
  removeMember(
    @CurrentUser() user: User,
    @Param('planId', ParseIntPipe) planId: number,
    @Param('targetUserId', ParseIntPipe) targetUserId: number,
  ) {
    try {
      this.hotels.removeMember(user.id, planId, targetUserId);
      return { success: true };
    } catch (err) {
      rethrow(err);
    }
  }

  @Get('users/search')
  searchUsers(@CurrentUser() user: User, @Query('q') q?: string) {
    return { users: this.hotels.searchUsers(user.id, q || '') };
  }
}
