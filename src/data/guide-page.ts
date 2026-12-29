// The rest of the everyday security guide (/guide/), around the tips in guide-tips.ts.
// Same text syntax: [label](href) links and **bold** (src/components/RichText.astro).

export interface GuideRow {
  who: string;
  what: string;
}

/** "Start here" checklist */
export const startSteps: readonly string[] = [
  'Freeze your credit at all three bureaus (tip [7](#tip-7))',
  'Set up a password manager (tip [13](#tip-13))',
  'Turn on two-step login for email and banking (tips [16](#tip-16) and [18](#tip-18))',
  'Turn on the free SIM lock at your phone carrier (tip [19](#tip-19))',
  'Agree on a family code word (tip [22](#tip-22))',
  'Turn on automatic updates (tip [53](#tip-53))',
  'Turn on transaction alerts at your bank (tip [5](#tip-5))',
  'Choose one device just for finances, if you can (tip [1](#tip-1))',
];

/** "Where to look first" */
export const whereToLook: readonly GuideRow[] = [
  { who: 'A parent of young children', what: '[7](#tip-7) (child credit freeze), [37](#tip-37) (AI toys), [50](#tip-50) (parental controls)' },
  { who: 'A teen', what: '[28](#tip-28) (private accounts), [49](#tip-49) (sextortion), [51](#tip-51) (odd messages from friends)' },
  { who: 'A student or young adult', what: '[9](#tip-9) (payment apps), [10](#tip-10) (investments), [46](#tip-46) and [47](#tip-47) (job scams)' },
  { who: 'A working adult or parent', what: '[13](#tip-13) (passwords), [24](#tip-24) (fake video calls), [32](#tip-32) (AI assistants), [38](#tip-38) (toll and package texts)' },
  { who: 'An older adult', what: '[3](#tip-3) (“keep it safe” calls), [11](#tip-11) (trusted contact), [22](#tip-22) (code word), [40](#tip-40) (remote access)' },
  { who: 'Helping an older relative', what: '[7](#tip-7) (credit freeze), [12](#tip-12) (property alerts), [42](#tip-42) (recovery scams), [43](#tip-43) (tell one person)' },
];

/** "What is happening now" */
export const nowFacts: readonly string[] = [
  '**Record losses.** The FBI logged [1,008,597 complaints](https://therecord.media/cyber-fraud-surges-to-17-billion-fbi-ic3) and about [$20.9 billion in losses](https://www.bitdefender.com/en-us/blog/hotforsecurity/fbi-cybercrime-losses-21-billion-2025-ai), up from $16.6 billion in 2024.',
  '**AI is already in the numbers.** About [22,000 FBI complaints](https://therecord.media/cyber-fraud-surges-to-17-billion-fbi-ic3) involved AI, with $893 million lost. The true figure is probably higher, because victims often cannot tell.',
  '**Impersonation leads.** People reported losing [$3.5 billion to imposters](https://ftc.gov/news-events/news/press-releases/2026/06/ftc-data-show-people-reported-losing-3-point-5-billion-imposter-scams-2025), often after a fake bank security alert.',
  '**Every age is a target.** A Gallup survey found [no difference by age](https://fortune.com/2026/10/24/ai-voice-cloning-scam-fake-kidnapping-safe-word/?rand=8593) in how often people fall victim. Older adults report [much larger losses](https://www.ftc.gov/news-events/news/press-releases/2026/10/ftc-issues-annual-report-congress-agencys-actions-protect-older-adults) when it happens.',
];

/** "If something goes wrong" */
export const helpSteps: readonly string[] = [
  'Stop all contact with the scammer. Save messages, receipts and phone numbers.',
  'If you paid, [contact the bank, card, app or gift card company](https://consumer.ftc.gov/articles/what-do-if-you-were-scammed) now. Say it was fraud and ask for a reversal.',
  'If you shared a password, change it there and anywhere else you used it. Turn on two-step login.',
  'If someone had access to your device, disconnect it from the internet. Change your passwords from a different device, then update your security software and run a scan.',
  'If you shared your Social Security number, freeze your credit and follow the plan at IdentityTheft.gov.',
  'Report it, even if you lost nothing.',
  'Expect follow-up scams that offer to get your money back.',
];

/** "Where to report it (US)" */
export const reportTo: readonly GuideRow[] = [
  { who: 'Immediate danger', what: '911' },
  { who: 'Any scam', what: '[ReportFraud.ftc.gov](https://reportfraud.ftc.gov)' },
  { who: 'Online crime or lost money', what: '[ic3.gov](https://www.ic3.gov) (type the address yourself)' },
  { who: 'Identity theft', what: '[IdentityTheft.gov](https://www.identitytheft.gov)' },
  { who: 'Cash sent by US mail', what: 'Postal Inspection Service, 1-877-876-2455' },
  { who: 'Child exploitation or sextortion', what: '[CyberTipline](https://report.cybertip.org), 1-800-843-5678, or the FBI, 1-800-CALL-FBI' },
  { who: 'Removing intimate images', what: '[Take It Down](https://takeitdown.ncmec.org) for under 18, [StopNCII.org](https://stopncii.org) for adults' },
  { who: 'A platform won’t remove an image within 48 hours', what: '[TakeItDown.ftc.gov](https://takeitdown.ftc.gov)' },
];

/** "About the sources" */
export const sourceNotes: readonly string[] = [
  'Laws, phone numbers and agencies here are for the United States.',
  'The phone and messaging advice from CISA was written for people at high risk of being targeted, such as senior officials. The tips used here suit everyone.',
  'The report on fake phone numbers in AI answers (tip [27](#tip-27)) comes from a security company’s blog that summarizes other outlets.',
  'Current alerts are posted at [consumer.ftc.gov](https://consumer.ftc.gov/consumer-alerts).',
  'Tips [73](#tip-73) to [87](#tip-87), [96](#tip-96) and [97](#tip-97) are the advanced tips. Tips [72](#tip-72) and [79](#tip-79) link to news summaries of NSA guidance, not the NSA documents themselves.',
];
