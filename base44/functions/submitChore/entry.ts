import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const choreId = body.chore_id;
    if (!choreId) return Response.json({ error: 'chore_id is required' }, { status: 400 });

    const chore = await base44.asServiceRole.entities.Chore.get(choreId)
      .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!chore) return Response.json({ error: 'Chore not found' }, { status: 404 });

    const page = await base44.asServiceRole.entities.FamilyMember.filter({ user_id: user.id }, { limit: 1 });
    const member = page.items[0];
    if (!member || chore.assigned_to !== member.id) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }
    if ((chore.status || 'todo') !== 'todo') {
      return Response.json({ error: 'This chore is not open' }, { status: 400 });
    }

    await base44.asServiceRole.entities.Chore.update(chore.id, { status: 'awaiting_approval' });
    return Response.json({ status: 'awaiting_approval' });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}