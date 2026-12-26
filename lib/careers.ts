// Open roles. To add one, append an object to JOBS and commit. No other code changes are needed.
// NOTE: description, skills and hiring-process text below is the template's placeholder text. Replace it with real role content.
// Do not add salary figures (brand rule: no prices on 3x content).
export type Job = {
  slug: string; title: string; summary: string; location: string; arrangement: string;
  type: string; mode: string; tag: string; listed: string;
  details: string[]; description: string[]; skills: string[]; process: string[];
  steps: { title: string; text: string }[];
};

export const JOBS: Job[] = [
  {
    "slug": "product-app-designer",
    "title": "Product App Designer",
    "summary": "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut elit tellus, luctus nec ullamcorper mattis, pulvinar dapibus leo.",
    "location": "Lagos, Nigeria",
    "arrangement": "Remote",
    "type": "Full Time",
    "mode": "Remote",
    "tag": "AI",
    "listed": "8 November 2025",
    "details": [
      "We’re looking for a Full time hire.",
      "Globally speaking... it’s a Fully remote(flexible).",
      "Candidates must have at least: 2-4 years experience.",
      "Competitive salary based on candidate's location and experiences."
    ],
    "description": [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla congue lectus euismod, tempus nisi eget, dignissim magna. Nunc eget dolor leo. Donec iaculis tempor molestie. Phasellus et risus hendrerit, malesuada sem eget, efficitur magna. Nam ornare tincidunt risus. Suspendisse potenti. Aliquam tempus imperdiet tellus, sit amet placerat massa viverra nec. Sed fermentum diam quis iaculis dapibus. Proin nec cursus sem, a mattis orci. Aenean sed felis in ante iaculis convallis.",
      "Etiam a purus ac ex venenatis euismod ut vel magna. Ut in ligula at nibh ornare iaculis ac eu elit. Phasellus eget leo eget dolor accumsan dapibus nec eget orci. In hac habitasse platea dictumst. Cras venenatis mi in fermentum commodo. Nunc convallis nibh mauris."
    ],
    "skills": [
      "Skill One",
      "Skill Two",
      "Skill Three",
      "Skill Four",
      "Skill Five",
      "Skill Six"
    ],
    "process": [
      "Etiam aliquet, quam ac vehicula tincidunt, ipsum felis porttitor purus, at sollicitudin elit arcu accumsan elit. Vestibulum egestas purus leo, vel volutpat tellus facilisis vitae. Donec pharetra tellus et dolor hendrerit convallis. Nullam vel metus ante. Nulla ullamcorper orci nec mi tristique venenatis.",
      "Sed egestas odio at metus venenatis consequat. Vestibulum vel urna nec erat tempor sagittis. Aliquam semper nisl sit amet justo tincidunt placerat. Morbi non ex a massa venenatis accumsan nec non nibh. Praesent viverra lorem ut posuere ornare. Maecenas ante orci, lobortis porttitor risus ac, tempus pharetra nisi."
    ],
    "steps": [
      {
        "title": "First Step Here",
        "text": "Proin porttitor ut felis id porta. Suspendisse vestibulum dictum consectetur."
      },
      {
        "title": "Second Step Here",
        "text": "Proin porttitor ut felis id porta. Suspendisse vestibulum dictum consectetur."
      },
      {
        "title": "Third Step Here",
        "text": "Proin porttitor ut felis id porta. Suspendisse vestibulum dictum consectetur."
      }
    ]
  },
  {
    "slug": "ai-engineering",
    "title": "AI Engineering",
    "summary": "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut elit tellus, luctus nec ullamcorper mattis, pulvinar dapibus leo.",
    "location": "Lagos, Nigeria",
    "arrangement": "Remote",
    "type": "Full Time",
    "mode": "Remote",
    "tag": "AI",
    "listed": "8 November 2025",
    "details": [
      "We’re looking for a Full time hire.",
      "Globally speaking... it’s a Fully remote(flexible).",
      "Candidates must have at least: 2-4 years experience.",
      "Competitive salary based on candidate's location and experiences."
    ],
    "description": [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla congue lectus euismod, tempus nisi eget, dignissim magna. Nunc eget dolor leo. Donec iaculis tempor molestie. Phasellus et risus hendrerit, malesuada sem eget, efficitur magna. Nam ornare tincidunt risus. Suspendisse potenti. Aliquam tempus imperdiet tellus, sit amet placerat massa viverra nec. Sed fermentum diam quis iaculis dapibus. Proin nec cursus sem, a mattis orci. Aenean sed felis in ante iaculis convallis.",
      "Etiam a purus ac ex venenatis euismod ut vel magna. Ut in ligula at nibh ornare iaculis ac eu elit. Phasellus eget leo eget dolor accumsan dapibus nec eget orci. In hac habitasse platea dictumst. Cras venenatis mi in fermentum commodo. Nunc convallis nibh mauris."
    ],
    "skills": [
      "Skill One",
      "Skill Two",
      "Skill Three",
      "Skill Four",
      "Skill Five",
      "Skill Six"
    ],
    "process": [
      "Etiam aliquet, quam ac vehicula tincidunt, ipsum felis porttitor purus, at sollicitudin elit arcu accumsan elit. Vestibulum egestas purus leo, vel volutpat tellus facilisis vitae. Donec pharetra tellus et dolor hendrerit convallis. Nullam vel metus ante. Nulla ullamcorper orci nec mi tristique venenatis.",
      "Sed egestas odio at metus venenatis consequat. Vestibulum vel urna nec erat tempor sagittis. Aliquam semper nisl sit amet justo tincidunt placerat. Morbi non ex a massa venenatis accumsan nec non nibh. Praesent viverra lorem ut posuere ornare. Maecenas ante orci, lobortis porttitor risus ac, tempus pharetra nisi."
    ],
    "steps": [
      {
        "title": "First Step Here",
        "text": "Proin porttitor ut felis id porta. Suspendisse vestibulum dictum consectetur."
      },
      {
        "title": "Second Step Here",
        "text": "Proin porttitor ut felis id porta. Suspendisse vestibulum dictum consectetur."
      },
      {
        "title": "Third Step Here",
        "text": "Proin porttitor ut felis id porta. Suspendisse vestibulum dictum consectetur."
      }
    ]
  },
  {
    "slug": "junior-data-scientist",
    "title": "Junior Data Scientist",
    "summary": "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut elit tellus, luctus nec ullamcorper mattis, pulvinar dapibus leo.",
    "location": "Lagos, Nigeria",
    "arrangement": "Remote",
    "type": "Full Time",
    "mode": "Remote",
    "tag": "AI",
    "listed": "8 November 2025",
    "details": [
      "We’re looking for a Full time hire.",
      "Globally speaking... it’s a Fully remote(flexible).",
      "Candidates must have at least: 2-4 years experience.",
      "Competitive salary based on candidate's location and experiences."
    ],
    "description": [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla congue lectus euismod, tempus nisi eget, dignissim magna. Nunc eget dolor leo. Donec iaculis tempor molestie. Phasellus et risus hendrerit, malesuada sem eget, efficitur magna. Nam ornare tincidunt risus. Suspendisse potenti. Aliquam tempus imperdiet tellus, sit amet placerat massa viverra nec. Sed fermentum diam quis iaculis dapibus. Proin nec cursus sem, a mattis orci. Aenean sed felis in ante iaculis convallis.",
      "Etiam a purus ac ex venenatis euismod ut vel magna. Ut in ligula at nibh ornare iaculis ac eu elit. Phasellus eget leo eget dolor accumsan dapibus nec eget orci. In hac habitasse platea dictumst. Cras venenatis mi in fermentum commodo. Nunc convallis nibh mauris."
    ],
    "skills": [
      "Skill One",
      "Skill Two",
      "Skill Three",
      "Skill Four",
      "Skill Five",
      "Skill Six"
    ],
    "process": [
      "Etiam aliquet, quam ac vehicula tincidunt, ipsum felis porttitor purus, at sollicitudin elit arcu accumsan elit. Vestibulum egestas purus leo, vel volutpat tellus facilisis vitae. Donec pharetra tellus et dolor hendrerit convallis. Nullam vel metus ante. Nulla ullamcorper orci nec mi tristique venenatis.",
      "Sed egestas odio at metus venenatis consequat. Vestibulum vel urna nec erat tempor sagittis. Aliquam semper nisl sit amet justo tincidunt placerat. Morbi non ex a massa venenatis accumsan nec non nibh. Praesent viverra lorem ut posuere ornare. Maecenas ante orci, lobortis porttitor risus ac, tempus pharetra nisi."
    ],
    "steps": [
      {
        "title": "First Step Here",
        "text": "Proin porttitor ut felis id porta. Suspendisse vestibulum dictum consectetur."
      },
      {
        "title": "Second Step Here",
        "text": "Proin porttitor ut felis id porta. Suspendisse vestibulum dictum consectetur."
      },
      {
        "title": "Third Step Here",
        "text": "Proin porttitor ut felis id porta. Suspendisse vestibulum dictum consectetur."
      }
    ]
  },
  {
    "slug": "customer-support",
    "title": "Customer Support",
    "summary": "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut elit tellus, luctus nec ullamcorper mattis, pulvinar dapibus leo.",
    "location": "Lagos, Nigeria",
    "arrangement": "Remote",
    "type": "Full Time",
    "mode": "Remote",
    "tag": "AI",
    "listed": "8 November 2025",
    "details": [
      "We’re looking for a Full time hire.",
      "Globally speaking... it’s a Fully remote(flexible).",
      "Candidates must have at least: 2-4 years experience.",
      "Competitive salary based on candidate's location and experiences."
    ],
    "description": [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla congue lectus euismod, tempus nisi eget, dignissim magna. Nunc eget dolor leo. Donec iaculis tempor molestie. Phasellus et risus hendrerit, malesuada sem eget, efficitur magna. Nam ornare tincidunt risus. Suspendisse potenti. Aliquam tempus imperdiet tellus, sit amet placerat massa viverra nec. Sed fermentum diam quis iaculis dapibus. Proin nec cursus sem, a mattis orci. Aenean sed felis in ante iaculis convallis.",
      "Etiam a purus ac ex venenatis euismod ut vel magna. Ut in ligula at nibh ornare iaculis ac eu elit. Phasellus eget leo eget dolor accumsan dapibus nec eget orci. In hac habitasse platea dictumst. Cras venenatis mi in fermentum commodo. Nunc convallis nibh mauris."
    ],
    "skills": [
      "Skill One",
      "Skill Two",
      "Skill Three",
      "Skill Four",
      "Skill Five",
      "Skill Six"
    ],
    "process": [
      "Etiam aliquet, quam ac vehicula tincidunt, ipsum felis porttitor purus, at sollicitudin elit arcu accumsan elit. Vestibulum egestas purus leo, vel volutpat tellus facilisis vitae. Donec pharetra tellus et dolor hendrerit convallis. Nullam vel metus ante. Nulla ullamcorper orci nec mi tristique venenatis.",
      "Sed egestas odio at metus venenatis consequat. Vestibulum vel urna nec erat tempor sagittis. Aliquam semper nisl sit amet justo tincidunt placerat. Morbi non ex a massa venenatis accumsan nec non nibh. Praesent viverra lorem ut posuere ornare. Maecenas ante orci, lobortis porttitor risus ac, tempus pharetra nisi."
    ],
    "steps": [
      {
        "title": "First Step Here",
        "text": "Proin porttitor ut felis id porta. Suspendisse vestibulum dictum consectetur."
      },
      {
        "title": "Second Step Here",
        "text": "Proin porttitor ut felis id porta. Suspendisse vestibulum dictum consectetur."
      },
      {
        "title": "Third Step Here",
        "text": "Proin porttitor ut felis id porta. Suspendisse vestibulum dictum consectetur."
      }
    ]
  }
];

export const getJob = (slug: string) => JOBS.find((j) => j.slug === slug);
