export interface SampleEmail {
  id: string;
  label: string;
  icon: string;
  content: string;
}

export const sampleEmails: SampleEmail[] = [
  {
    id: 'dj',
    label: 'DJ Equipment',
    icon: '🎧',
    content: `Hi NSP Cases,

I'm a touring DJ and I need flight cases for my setup — 2x Pioneer CDJ-3000 units and a DJM-V10 mixer. These will be going in and out of vans and cargo holds every weekend, so they need to be properly road-worthy.

I'd prefer individual cases for each unit rather than a single coffin case, as I sometimes run different configurations. Recessed handles would be great, and I need them to stack securely.

I have a run of gigs starting in 6 weeks so would appreciate a quick turnaround if possible.

Cheers,
Marcus Thompson
DJ / Producer`,
  },
  {
    id: 'medical',
    label: 'Medical Equipment',
    icon: '🏥',
    content: `Dear NSP Cases Team,

We are a medical equipment distributor and require custom transit cases for sensitive diagnostic equipment. Specifically, we need cases for:

- 3x portable ultrasound units (Philips Lumify)
- 1x patient monitoring system with accessories

The cases must be IP67-rated as the equipment will be transported to remote field hospitals, sometimes in adverse weather conditions. Temperature stability during transit is also a concern — we need closed-cell foam that won't absorb moisture.

We also need each case to have a labelling system for asset tracking, and the foam cutouts must be precise to prevent any movement during transit.

Please provide a quote and estimated lead time.

Best regards,
Dr. Sarah Chen
Procurement Manager, MedTech Solutions Ltd`,
  },
  {
    id: 'film',
    label: 'Film Production',
    icon: '🎬',
    content: `Hey there,

We're a film production company prepping for a 3-month shoot in Iceland and need custom foam inserts for our camera department's kit:

- 1x RED V-RAPTOR 8K camera body
- 4x Canon CN-E prime lenses (24mm, 35mm, 50mm, 85mm)
- 1x Tilta camera cage and follow focus system
- Various accessories (batteries, media, cables)

The lenses are the priority — they need individual CNC-cut foam cradles that hold them absolutely secure. We already have Peli 1650 cases but the generic foam is rubbish for this setup.

Can you do custom foam inserts for existing cases, or would you recommend your own cases? We're open to either approach.

Need everything sorted within 3 weeks ideally.

Thanks,
Jake Morrison
Camera Department, Northlight Films`,
  },
  {
    id: 'vague',
    label: 'Vague Enquiry',
    icon: '📦',
    content: `Hi, I need some cases for my equipment. Can you help me with a quote?

Thanks`,
  },
];
