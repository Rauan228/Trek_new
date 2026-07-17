import { Injectable } from '@nestjs/common';
import * as svc from '../../services/hotelCompareService';

@Injectable()
export class HotelsService {
  listPlans(userId: number) {
    return svc.listPlans(userId);
  }
  getPlan(userId: number, planId: number) {
    return svc.getPlan(userId, planId);
  }
  createPlan(userId: number, data: Parameters<typeof svc.createPlan>[1]) {
    return svc.createPlan(userId, data);
  }
  updatePlan(userId: number, planId: number, data: Parameters<typeof svc.updatePlan>[2]) {
    return svc.updatePlan(userId, planId, data);
  }
  deletePlan(userId: number, planId: number) {
    return svc.deletePlan(userId, planId);
  }
  listOptions(userId: number, planId: number) {
    return svc.listOptions(userId, planId);
  }
  createOption(userId: number, planId: number, data: Parameters<typeof svc.createOption>[2]) {
    return svc.createOption(userId, planId, data);
  }
  updateOption(userId: number, optionId: number, data: Parameters<typeof svc.updateOption>[2]) {
    return svc.updateOption(userId, optionId, data);
  }
  deleteOption(userId: number, optionId: number) {
    return svc.deleteOption(userId, optionId);
  }
  upsertVote(userId: number, optionId: number, score: number, comment?: string | null) {
    return svc.upsertVote(userId, optionId, score, comment);
  }
  listVotes(userId: number, optionId: number) {
    return svc.listVotes(userId, optionId);
  }
  listMembers(userId: number, planId: number) {
    return svc.listMembers(userId, planId);
  }
  addMember(userId: number, planId: number, targetUserId: number, role?: string) {
    return svc.addMember(userId, planId, targetUserId, role);
  }
  removeMember(userId: number, planId: number, targetUserId: number) {
    return svc.removeMember(userId, planId, targetUserId);
  }
  searchUsers(userId: number, q: string) {
    return svc.searchUsers(userId, q);
  }
}
