/*
  English texts for the newer sections: analytics, search, resources,
  glossary, quizzes, donor banners.

  A separate file, mirroring sections-ru.ts key for key. Both are read as one
  object by the dictionary, so a key missing here would be a compile error,
  not a silent gap on the page.
*/

const sections = {
  partners: {
    title: "Supported by",
    donors: "Donors",
    partners: "Partners",
    executor: "Project implementer",
  },

  mapPage: {
    title: "Case map",
    lead: "Where confirmed violations were spotted. Select a pin to read about the case.",
    filterAll: "All",
    filterLabel: "Filter by type",
    search: "Search text, city, region",
    open: "Read about the case",
    approximate: "approximate, centre of the region",
    listTitle: "Cases on the map",
    empty: "No cases match this filter.",
    withoutPlace: "{n} more have no location given; they are in the full list of cases.",
  },

  analyticsPage: {
    title: "Analytics",
    lead:
      "What the reports we have received add up to. Both confirmed cases and " +
      "those still in the queue are counted.",

    /* The honest caveat. The section is public, and people are entitled to
       know that part of these numbers are unverified reports which may not
       hold up. */
    scopeNote:
      "Unverified reports are counted too. These are what people told us, " +
      "not established facts: some will not be confirmed.",
    scopeConfirmed: "of them confirmed by review",

    totalTitle: "Reports in total",
    typesTitle: "By type of violation",
    typesLead: "The share of each type among all reports.",
    trendTitle: "Over the past year",
    trendLead:
      "By month, each type separately. All three share one scale — otherwise " +
      "charts that look alike would mean different numbers.",
    sourcesTitle: "Where it happens",
    sourcesLead: "The platforms people complain about most.",
    regionsTitle: "By region",
    regionsLead: "Naming a region is optional, so not every report is here.",

    confirmed: "confirmed",
    pending: "under review",
    rejected: "not confirmed",
    empty: "No data yet — at least one report is needed.",
    regionUnknown: "Region not given",
    sourceUnknown: "Platform not given",
  },

  searchPage: {
    title: "Search",
    lead: "Searches cases, the digest, violation types and the glossary.",
    placeholder: "What to look for",
    action: "Search",
    hint: "Type at least two characters.",
    nothing: "Nothing found for “{q}”.",
    nothingHint: "Try a single word instead of a phrase.",
    found: "Found: {n}",

    groupCases: "Cases",
    groupNews: "Media digest",
    groupTypes: "Types of violations",
    groupGlossary: "Glossary",
  },

  resourcesPage: {
    title: "Useful resources",
    lead:
      "Where to go if you want to check something yourself. These are other " +
      "people’s sites — we neither run them nor answer for what is on them.",

    groupVerify: "Tools for checking things yourself",
    groupFactcheck: "Organisations that check full time",
    groupFreedom: "Free speech and protection of journalists",

    /* Notes on each resource. The key is the id from src/lib/resources.ts. */
    notes: {
      haveIBeenPwned: "Check whether your mailbox has been exposed in a known data breach — if it has, change the password at once.",
      caMediators: "A school of peacemaking in Central Asia: training for journalists and mediators, research on hate speech and reconciliation.",
      mediaPolicy: "Legal advice and support for journalists whose rights are violated; news and reports on media freedom.",
      journalists: "A public association: news on journalism and free speech, contests and training for journalists.",
      mediaSabak: "Online courses in media and information literacy, a test and a library.",
      communityMedia: "News, articles and multimedia from local media across the regions of Kyrgyzstan.",
      aikyn: "A coalition of civil society, independent media and tech experts protecting free expression and digital rights.",
      cybertor: "Page of the Ministry of Internal Affairs cybercrime department: cybercrime and police work.",
      ombudsman: "The Akyikatchy protects the rights and freedoms of people and citizens. Hotline: 115.",
      factCheckExplorer:
        "A search across checks already published: someone may have looked " +
        "into this claim before you.",
      tineye: "Reverse image search. Shows where a picture appeared earlier.",
      bellingcat:
        "Open-source investigations, and teaching material on how to run them.",
      ifcn:
        "An association of fact-checking organisations and the code of " +
        "principles they work by.",
      factcheckOrg: "Checks of public statements, with the sources shown.",
      snopes: "The oldest archive of debunked rumours and hoaxes.",
      cpj: "Pressure on journalists, country by country, our region included.",
      article19: "Freedom of expression: research and legal analysis.",
      internews:
        "Media support programmes; MediaMap was made under one of them.",
    },
    /* Имена ресурсов там, где они отличаются от строки name в
       src/lib/resources.ts (у организации название по-русски, по-
       английски и по-кыргызски разные). Ключ — тот же id ресурса. */
    titles: {
      caMediators: "School of Peacemaking & Media Technology in Central Asia",
    },

    localTitle: "Know another local project?",
    localBody: "Write to us if one more resource belongs here, and we will add it.",
    helpTitle: "Emergency help",
  },

  glossaryPage: {
    title: "Glossary",
    lead:
      "Words that come up in our write-ups and in the digest. Short, and " +
      "without sending you to another word on the same list.",
    typeLink: "More about this type of violation",
  },

  quizPage: {
    title: "Test yourself",
    lead:
      "Scenario questions on recognising hate speech: telling criticism " +
      "and opinion from discrimination, a threat from harshness, an " +
      "investigation from blaming a whole group.",
    howTitle: "How it works",
    howBody:
      "Choose the one best-founded answer — an explanation opens after " +
      "it. In real cases you assess not a single phrase but the context, " +
      "the target, the intent, the speaker's status, the reach, the " +
      "evidence and the likely consequences. Not every rude remark is " +
      "hate speech, and not every harmful call is a call for physical " +
      "violence.",
    testsTitle: "Quizzes",
    questionsCount: "{count} questions",
    start: "Take the quiz",
    back: "All quizzes",
    questionLabel: "Question {n} of {total}",
    correct: "Correct",
    wrong: "Incorrect",
    rightAnswer: "The right answer:",
    why: "Why:",
    progress: "Answered: {done} of {total}",
    resultTitle: "Your score",
    result: "{score} of {total}",
    resultBody: "Select a question to go back to its explanation.",
    situation: "Situation",
    reconstruction: "A training reconstruction, not a real post",
    lookFor: "What to look at",
    lookForBody: "Target · protected characteristic · call to action · context · reach",
    answerOnce: "You answer once, and then the explanation opens.",
    nextQuestion: "Next question",
    previousQuestion: "Previous question",
    showResult: "Show the result",
    review: "See the explanation",
    retry: "Try again",
    next: "Next quiz",
    disclaimer:
      "These quizzes are for media literacy and moderation training, not " +
      "for legal conclusions. Legal definitions of protected " +
      "characteristics, incitement and threats differ between countries; " +
      "ambiguous cases need assessing in context. All scenarios are " +
      "teaching reconstructions, not quotes from real publications.",
    sourceNote: "",
    seeAlsoTitle: "To go deeper",
    seeAlsoBody:
      "The violation types and the glossary explain the same ideas in " +
      "more detail.",
    panel: {
      title: "Questions from the editors",
      lead:
        "Short quizzes: tell a news report from a fake, take apart a headline, " +
        "recognise hate speech in a comment.",
      progress: "Question {n} of {total}",
      right: "Correct",
      wrong: "Not quite",
      next: "Next",
      finish: "See the result",
      again: "Start over",
      resultTitle: "Your result",
      resultAll: "Every answer right. Not everyone who works with text daily can tell these apart.",
      resultGood: "More than half right. The guide to the types of violations covers the rest.",
      resultPoor: "Hard going so far, and that is normal: plenty of people fall for these. Have a look at the types of violations.",
    },
    toTypes: "Types of violations",
    toGlossary: "Glossary",
  },
};

export default sections;
