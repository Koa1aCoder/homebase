import React, { useState } from "react";
import { SettingsCard, ActionRow } from "@/components/settings/SettingsShared";
import InfoDialog from "@/components/settings/InfoDialog";
import FeedbackDialog from "@/components/settings/FeedbackDialog";

const HELP = (
  <>
    <div>
      <p className="font-medium text-emerald-950">How do points work?</p>
      <p>Complete chores to earn points. A parent approves each chore, then points are added to your total. Spend points in the Rewards store.</p>
    </div>
    <div>
      <p className="font-medium text-emerald-950">How do I add a chore or event?</p>
      <p>Parents can add chores from the Chores page and events from the Schedule page. Kids can ask Homey, the assistant, to add them too.</p>
    </div>
    <div>
      <p className="font-medium text-emerald-950">Where do I see my points?</p>
      <p>On the home dashboard, the Progress page, and the Leaderboard. Ask Homey “how many points do I have?” for a quick answer.</p>
    </div>
    <div>
      <p className="font-medium text-emerald-950">How do rewards get fulfilled?</p>
      <p>After you redeem a reward, a parent reviews and marks it fulfilled. You can see the status in the Rewards store and your alerts.</p>
    </div>
  </>
);

const TUTORIALS = (
  <>
    <div>
      <p className="font-medium text-emerald-950">1. Set up your family</p>
      <p>Go to Family and add each member as a parent or kid. Pick an emoji and color for everyone.</p>
    </div>
    <div>
      <p className="font-medium text-emerald-950">2. Add chores & tasks</p>
      <p>Assign chores with points and due dates. Add personal tasks with priorities from the Tasks page.</p>
    </div>
    <div>
      <p className="font-medium text-emerald-950">3. Track the schedule</p>
      <p>Add school, sports, and family events on the Schedule page so nothing gets missed.</p>
    </div>
    <div>
      <p className="font-medium text-emerald-950">4. Earn & redeem</p>
      <p>Kids complete chores, parents approve, points add up, then kids redeem rewards from the store.</p>
    </div>
    <div>
      <p className="font-medium text-emerald-950">5. Ask Homey</p>
      <p>Use the Homey assistant for quick answers about your week, points, and what to do next.</p>
    </div>
  </>
);

const CONTACT = (
  <>
    <p>For help with your HomeBase app, the fastest route is the in-app Homey assistant or the tutorials above.</p>
    <p>If something isn't working, use <span className="font-medium text-emerald-950">Report a bug</span> to send details to your household's parent. For account or billing issues, contact Base44 support through the platform dashboard.</p>
  </>
);

export default function HelpSection({ onToast }) {
  const [info, setInfo] = useState(null);
  const [feedback, setFeedback] = useState(null);

  return (
    <div className="space-y-5">
      <SettingsCard emoji="🆘" title="Help & Support" description="We're here to help.">
        <ActionRow label="Help Center" description="Browse guides and FAQs" buttonLabel="Open" onClick={() => setInfo({ emoji: "📚", title: "Help Center", description: "Quick answers to common questions.", body: HELP })} />
        <ActionRow label="Tutorials" description="Learn how HomeBase works" buttonLabel="View" onClick={() => setInfo({ emoji: "🎓", title: "Tutorials", description: "Get started in five steps.", body: TUTORIALS })} />
        <ActionRow label="Contact support" description="Reach the HomeBase team" buttonLabel="Contact" onClick={() => setInfo({ emoji: "✉️", title: "Contact support", description: "How to get help.", body: CONTACT })} />
        <ActionRow label="Report a bug" description="Something broken?" buttonLabel="Report" onClick={() => setFeedback("Report a bug")} />
        <ActionRow label="Send feedback" description="Share your thoughts" buttonLabel="Send" onClick={() => setFeedback("Send feedback")} />
        <ActionRow label="Feature request" description="Suggest a new feature" buttonLabel="Suggest" onClick={() => setFeedback("Feature request")} />
      </SettingsCard>

      <InfoDialog
        open={!!info}
        onOpenChange={(o) => !o && setInfo(null)}
        emoji={info?.emoji}
        title={info?.title}
        description={info?.description}
      >
        {info?.body}
      </InfoDialog>
      <FeedbackDialog
        open={!!feedback}
        onOpenChange={(o) => !o && setFeedback(null)}
        kind={feedback}
        onSubmitted={onToast}
      />
    </div>
  );
}