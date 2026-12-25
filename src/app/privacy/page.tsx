import type { Metadata } from "next";
import { LegalPage } from "@/components/legal";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" }, description: "What Lattic collects, why, and how to have it deleted." };

/* DRAFT: written to match exactly what the code does. The team, and ideally a trusted adult, must read it before launch. */
const mail = <a className="text-apricot underline decoration-apricot/40 underline-offset-4" href="mailto:research.lattic@gmail.com">research.lattic@gmail.com</a>;

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="25 December 2026"
      intro="Lattic is a student-run research program. This page says what we collect, why, and how to have it deleted, in plain words."
      sections={[
        ["What we collect from students", <ul key="a"><li>Your name, email, grade, city, school, topics and how you heard about us</li><li>Your mobile number and a question you&apos;re curious about, only if you give them</li><li>The invite code you used, and which friends joined with yours</li><li>The time you joined, what you agreed to, and which website or link brought you here</li><li>A scrambled fingerprint of your network, to spot fake sign-ups. We don&apos;t save your IP address in our database.</li></ul>],
        ["What we collect from mentors", <p key="a">Your name, email, institution, degree stage, research field, available hours, profile link and your answer about why you want to mentor. We keep this in a separate database from students&apos; details, and email you to confirm we got it and about your application.</p>],
        ["What we collect when you write to us", <p key="a">Your name, email, who you are (a student or parent, for example) and your message. We use it only to reply to you, and delete it if you ask.</p>],
        ["Why we use it", <ul key="a"><li>To run the waitlist, applications and pods</li><li>To email you about Lattic (see below)</li><li>To give early and priority access fairly</li><li>To understand which cities, schools and topics students come from</li></ul>],
        ["How we use your email", <><p>Most of our students are under 18, so we keep this short and simple. We email you:</p><ul><li>to confirm your place on the waitlist and give you your page link</li><li>when applications open, and if a date changes</li><li>about your own application or your place in a cohort</li></ul><p>We don&apos;t send adverts or pass your address to anyone who does. You can leave at any time from your own page.</p></>],
        ["What your friends can see", <p key="a">If you share your invite link, anyone who opens it sees your first name. Your friend sees it on their page too. You see how many friends joined, not their details.</p>],
        ["Who else handles it", <><p>We don&apos;t sell your details or show ads. These companies store or send data for us so that the site works:</p><ul><li>Vercel, which hosts the website</li><li>Neon, which stores the database, in Singapore</li><li>Resend, which sends our emails and receives mail sent to lattic.in addresses</li></ul><p>Only the Lattic team can open the full list.</p></>],
        ["If you're under 18", <p key="a">Ask your parent or guardian before you join. We&apos;ll ask them to agree before you get a seat. A parent or guardian can write to us at any time to see, correct or delete their child&apos;s details.</p>],
        ["What stays on your device", <p key="a">Your browser remembers your unfinished form and your page link, so you don&apos;t have to start again. We don&apos;t use advertising cookies or trackers.</p>],
        ["How to see, correct or delete it", <p key="a">To delete everything, open your page from our email and choose &ldquo;Remove me from the waitlist&rdquo;. It happens straight away. For anything else, write to {mail}.</p>],
        ["How long we keep it", <p key="a">Until you ask us to delete it, or until we no longer need it to run Lattic.</p>],
        ["Changes", <p key="a">If we change something important here, we&apos;ll email you before it applies.</p>],
      ]}
    />
  );
}
