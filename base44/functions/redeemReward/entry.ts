import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const rewardId = body.reward_id;
    if (!rewardId) return Response.json({ error: 'reward_id is required' }, { status: 400 });

    const reward = await base44.asServiceRole.entities.Reward.get(rewardId)
      .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!reward || !reward.active) return Response.json({ error: 'This reward is not available' }, { status: 404 });
    if (reward.stock != null && reward.stock <= 0) {
      return Response.json({ error: 'This reward is out of stock' }, { status: 400 });
    }

    // Resolve the member the redemption is for: the caller's own linked member,
    // or, for a parent, a member of their own family.
    let member = null;
    if (body.member_id) {
      member = await base44.asServiceRole.entities.FamilyMember.get(body.member_id)
        .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
      if (!member) return Response.json({ error: 'Member not found' }, { status: 404 });
      const isOwnMember = !!member.user_id && member.user_id === user.id;
      const isOwnFamily = user.role === 'admin' && member.created_by_id === user.id;
      if (!isOwnMember && !isOwnFamily) return Response.json({ error: 'Forbidden' }, { status: 403 });
    } else {
      const page = await base44.asServiceRole.entities.FamilyMember.filter({ user_id: user.id }, { limit: 1 });
      member = page.items[0];
      if (!member) return Response.json({ error: 'No linked family member' }, { status: 404 });
    }

    const balance = member.points || 0;
    if (balance < reward.cost) return Response.json({ error: 'Not enough points' }, { status: 400 });

    // Points spent comes from the reward record, never from the caller.
    const redemption = await base44.asServiceRole.entities.Redemption.create({
      reward_id: reward.id,
      reward_title: reward.title,
      reward_emoji: reward.emoji || '🎁',
      member_id: member.id,
      member_name: member.name,
      member_user_id: member.user_id || user.id,
      points_spent: reward.cost,
      status: 'pending',
    });

    await base44.asServiceRole.entities.FamilyMember.update(member.id, { points: balance - reward.cost });

    if (reward.stock != null) {
      const newStock = reward.stock - 1;
      await base44.asServiceRole.entities.Reward.update(reward.id, { stock: newStock, active: newStock > 0 });
    }

    return Response.json({ redemption });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}