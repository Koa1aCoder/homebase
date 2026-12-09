import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const redemptionId = body.redemption_id;
    const action = body.action;
    if (!redemptionId) return Response.json({ error: 'redemption_id is required' }, { status: 400 });
    if (action !== 'fulfill' && action !== 'cancel') {
      return Response.json({ error: 'action must be fulfill or cancel' }, { status: 400 });
    }

    const red = await base44.asServiceRole.entities.Redemption.get(redemptionId)
      .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!red) return Response.json({ error: 'Redemption not found' }, { status: 404 });
    if (red.status !== 'pending') return Response.json({ error: 'This request was already resolved' }, { status: 400 });

    const member = await base44.asServiceRole.entities.FamilyMember.get(red.member_id)
      .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (member && member.created_by_id !== user.id) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (action === 'fulfill') {
      await base44.asServiceRole.entities.Redemption.update(red.id, { status: 'fulfilled' });
      return Response.json({ status: 'fulfilled' });
    }

    // Refund from verified records: the reward's current cost caps what can be returned.
    const reward = red.reward_id
      ? await base44.asServiceRole.entities.Reward.get(red.reward_id)
          .catch((e) => (e.status === 404 ? null : Promise.reject(e)))
      : null;
    const recorded = red.points_spent || 0;
    const refund = reward ? Math.min(recorded, reward.cost || 0) : recorded;

    if (member && refund > 0) {
      await base44.asServiceRole.entities.FamilyMember.update(member.id, { points: (member.points || 0) + refund });
    }
    await base44.asServiceRole.entities.Redemption.update(red.id, { status: 'cancelled' });

    return Response.json({ status: 'cancelled', refunded: refund });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}