/**
 * Test Scenarios for Real-time Check Benchmarking
 *
 * Each scenario has:
 * - title: Name of the scenario
 * - description: What it tests
 * - paragraphs: Array of text segments to "type" (simulates natural writing)
 * - expectedIssues: Known issues for accuracy measurement
 * - typingSpeed: Characters per second (simulates writing pace)
 */

export interface ExpectedIssue {
  type: 'spelling' | 'grammar' | 'punctuation' | 'style' | 'tone';
  originalText: string;
  expectedFix?: string;
  description: string;
}

export interface TestScenario {
  id: string;
  title: string;
  description: string;
  paragraphs: string[];
  expectedIssues: ExpectedIssue[];
  typingSpeed: 'slow' | 'normal' | 'fast'; // chars per second: slow=3, normal=8, fast=15
}

// ---------------------------------------------------------------------------
// Scenario 1: Blog Article with Mixed Errors
// ---------------------------------------------------------------------------

export const scenario1_blogArticle: TestScenario = {
  id: 'blog-article',
  title: 'Blog Article: Tech Trends',
  description: 'A typical blog post with spelling, grammar, and style issues. Tests natural article writing flow.',
  typingSpeed: 'normal',
  paragraphs: [
    // Title
    `The Futre of Artifical Inteligence in Everyday Life`,

    // Intro paragraph - has spelling + grammar issues
    `Artificial intelligence have become an integral part of our daily lifes. From the moment we wake up to when we goes to sleep, AI systems is working behind the scenes to make our experiences more personalized and efficient. But what does this actualy mean for the average person?`,

    // Subtitle
    `How AI is Changeing Our Homes`,

    // Body paragraph 1 - grammar + punctuation issues
    `Smart home devices has revolutionized the way we interact with our living spaces. Thermostats learn our preferences lights adjust automaticaly and security systems can distinguish between family members and strangers. The technology are becoming more sophisticated every day, however many people still dont understand how it works.`,

    // Body paragraph 2 - style + tone issues
    `It is important to note that the implementation of artificial intelligence solutions in residential environments represents a paradigm shift in terms of how humans interface with their domiciles. The utilization of machine learning algorithms facilitates the optimization of energy consumption patterns. Basically, your house gets smarter and stuff.`,

    // Conclusion - mixed issues
    `In conclusion, AI will definately continue to shape our homes and lifes. Weather you embrace it or not, the technology is hear to stay. The question isnt if AI will become more prevalent, but rather how quick we adapt to these changes.`,
  ],
  expectedIssues: [
    // Title issues
    { type: 'spelling', originalText: 'Futre', expectedFix: 'Future', description: 'Misspelled: Futre → Future' },
    { type: 'spelling', originalText: 'Artifical', expectedFix: 'Artificial', description: 'Misspelled: Artifical → Artificial' },
    { type: 'spelling', originalText: 'Inteligence', expectedFix: 'Intelligence', description: 'Misspelled: Inteligence → Intelligence' },

    // Paragraph 1 issues
    { type: 'grammar', originalText: 'intelligence have', expectedFix: 'intelligence has', description: 'Subject-verb agreement' },
    { type: 'spelling', originalText: 'lifes', expectedFix: 'lives', description: 'Misspelled: lifes → lives' },
    { type: 'grammar', originalText: 'we goes', expectedFix: 'we go', description: 'Subject-verb agreement' },
    { type: 'grammar', originalText: 'systems is', expectedFix: 'systems are', description: 'Subject-verb agreement' },
    { type: 'spelling', originalText: 'actualy', expectedFix: 'actually', description: 'Misspelled: actualy → actually' },

    // Subtitle issues
    { type: 'spelling', originalText: 'Changeing', expectedFix: 'Changing', description: 'Misspelled: Changeing → Changing' },

    // Paragraph 2 issues
    { type: 'grammar', originalText: 'devices has', expectedFix: 'devices have', description: 'Subject-verb agreement' },
    { type: 'spelling', originalText: 'automaticaly', expectedFix: 'automatically', description: 'Misspelled: automaticaly → automatically' },
    { type: 'grammar', originalText: 'technology are', expectedFix: 'technology is', description: 'Subject-verb agreement' },
    { type: 'punctuation', originalText: 'day, however', expectedFix: 'day; however', description: 'Comma splice, needs semicolon' },
    { type: 'punctuation', originalText: 'dont', expectedFix: "don't", description: 'Missing apostrophe' },

    // Paragraph 3 issues (style/tone)
    { type: 'style', originalText: 'It is important to note that', expectedFix: '', description: 'Wordy/unnecessary preamble' },
    { type: 'style', originalText: 'in terms of', expectedFix: '', description: 'Wordy phrase' },
    { type: 'style', originalText: 'interface with their domiciles', expectedFix: 'interact with their homes', description: 'Overly formal/jargon' },
    { type: 'style', originalText: 'facilitates the optimization of', expectedFix: 'optimizes', description: 'Nominalization/wordiness' },
    { type: 'tone', originalText: 'Basically, your house gets smarter and stuff', expectedFix: '', description: 'Too casual, inconsistent register' },

    // Conclusion issues
    { type: 'spelling', originalText: 'definately', expectedFix: 'definitely', description: 'Misspelled: definately → definitely' },
    { type: 'spelling', originalText: 'lifes', expectedFix: 'lives', description: 'Misspelled: lifes → lives' },
    { type: 'grammar', originalText: 'Weather', expectedFix: 'Whether', description: 'Wrong word: Weather → Whether (homophone)' },
    { type: 'grammar', originalText: 'hear', expectedFix: 'here', description: 'Wrong word: hear → here (homophone)' },
    { type: 'grammar', originalText: 'isnt', expectedFix: "isn't", description: 'Missing apostrophe (contraction)' },
    { type: 'grammar', originalText: 'how quick', expectedFix: 'how quickly', description: 'Adverb needed: quick → quickly' },
  ],
};

// ---------------------------------------------------------------------------
// Scenario 2: Business Email with Professional Errors
// ---------------------------------------------------------------------------

export const scenario2_businessEmail: TestScenario = {
  id: 'business-email',
  title: 'Business Email: Project Update',
  description: 'A professional email with common workplace writing mistakes.',
  typingSpeed: 'fast',
  paragraphs: [
    `Subject: Quartely Project Update - Q4 Milestones`,

    `Dear Team,`,

    `I wanted to reach out and provide an update on our progess for the fourth quarter. The team have been working diligently on several key intiatives, and I'm please to report that we are on track to meet our goals.`,

    `First and formost, the new customer portal is aproximately 85% complete. The development team has made signifcant strides in improving the user experiance. We expect to launch by the end of the month, irregardless of any minor bugs that may still need addressing.`,

    `Secondly, our sales figures for this quarter is exceeding expectations. Revenue have increased by 23% compared to last year. This acheivement is a testament to the hard work of everyone envolved.`,

    `Moving foward, we will be focusing on the following priorites:
- Finalize the portal launch
- Conduct customer feedback sessions
- Prepare the annual report`,

    `Please dont hesitate to reach out if you have any questions or concerns. I look foward to our continued success.`,

    `Best regards,
John Smith
Project Manager`,
  ],
  expectedIssues: [
    // Subject line
    { type: 'spelling', originalText: 'Quartely', expectedFix: 'Quarterly', description: 'Misspelled: Quartely → Quarterly' },

    // Paragraph 1
    { type: 'spelling', originalText: 'progess', expectedFix: 'progress', description: 'Misspelled: progess → progress' },
    { type: 'grammar', originalText: 'team have', expectedFix: 'team has', description: 'Subject-verb agreement (collective noun)' },
    { type: 'spelling', originalText: 'intiatives', expectedFix: 'initiatives', description: 'Misspelled: intiatives → initiatives' },
    { type: 'grammar', originalText: "I'm please", expectedFix: "I'm pleased", description: 'Missing -ed ending' },

    // Paragraph 2
    { type: 'spelling', originalText: 'formost', expectedFix: 'foremost', description: 'Misspelled: formost → foremost' },
    { type: 'spelling', originalText: 'aproximately', expectedFix: 'approximately', description: 'Misspelled: aproximately → approximately' },
    { type: 'spelling', originalText: 'signifcant', expectedFix: 'significant', description: 'Misspelled: signifcant → significant' },
    { type: 'spelling', originalText: 'experiance', expectedFix: 'experience', description: 'Misspelled: experiance → experience' },
    { type: 'grammar', originalText: 'irregardless', expectedFix: 'regardless', description: 'Non-standard word: irregardless → regardless' },

    // Paragraph 3
    { type: 'grammar', originalText: 'figures for this quarter is', expectedFix: 'figures for this quarter are', description: 'Subject-verb agreement' },
    { type: 'grammar', originalText: 'Revenue have', expectedFix: 'Revenue has', description: 'Subject-verb agreement' },
    { type: 'spelling', originalText: 'acheivement', expectedFix: 'achievement', description: 'Misspelled: acheivement → achievement' },
    { type: 'spelling', originalText: 'envolved', expectedFix: 'involved', description: 'Misspelled: envolved → involved' },

    // Paragraph 4
    { type: 'spelling', originalText: 'foward', expectedFix: 'forward', description: 'Misspelled: foward → forward' },
    { type: 'spelling', originalText: 'priorites', expectedFix: 'priorities', description: 'Misspelled: priorites → priorities' },

    // Closing
    { type: 'punctuation', originalText: 'dont', expectedFix: "don't", description: 'Missing apostrophe' },
    { type: 'spelling', originalText: 'foward', expectedFix: 'forward', description: 'Misspelled: foward → forward' },
  ],
};

// ---------------------------------------------------------------------------
// Scenario 3: Academic Essay with Formal Writing Issues
// ---------------------------------------------------------------------------

export const scenario3_academicEssay: TestScenario = {
  id: 'academic-essay',
  title: 'Academic Essay: Climate Change',
  description: 'An academic-style essay with grammar, style, and clarity issues common in student writing.',
  typingSpeed: 'slow',
  paragraphs: [
    `The Impact of Climate Change on Global Ecosytems`,

    `Climate change is one of the most presssing issues facing humanity today. The scientific concensus is clear: human activities is contributing to rising global temperatures, which in turn are effecting ecosystems around the world. This essay will examine the various ways in which climate change impacts biodiversity and discuss potentail solutions.`,

    `The Causes of Climate Change`,

    `The primary cause of climate change are the emission of greenhouse gases, particularily carbon dioxide and methane. These gases trap heat in the Earth's atmosphere, leading to what scientists refered to as the "greenhouse effect." Since the Industrial Revolution, the concentration of CO2 in the atmosphere have increased by over 40 percent.`,

    `Effects on Wildlife`,

    `Many species is struggling to adapt to rapidly changing conditions. Polar bears, for example, are loosing their habitat as Arctic ice melts. Similarly, coral reefs is dying due to ocean acidification and rising water tempertures. The rate at which species are going extinct are unprecedented in human history.`,

    `Possible Solutions`,

    `In order to address climate change, a multifaceted approach is neccessary. Goverments must implement stricter regulations on carbon emmisions. Individuals can also make a diffrence by reducing their carbon footprint. Some scientists believe that new technologies, such as carbon capture, could potentially maybe help mitigate the effects.`,

    `In conclusion, climate change poses a existential threat to our planet. Without immediate action, the consquences could be catostrophic. It is imperitive that we act now to protect our enviroment for future generations.`,
  ],
  expectedIssues: [
    // Title
    { type: 'spelling', originalText: 'Ecosytems', expectedFix: 'Ecosystems', description: 'Misspelled: Ecosytems → Ecosystems' },

    // Intro
    { type: 'spelling', originalText: 'presssing', expectedFix: 'pressing', description: 'Misspelled: presssing → pressing' },
    { type: 'spelling', originalText: 'concensus', expectedFix: 'consensus', description: 'Misspelled: concensus → consensus' },
    { type: 'grammar', originalText: 'activities is', expectedFix: 'activities are', description: 'Subject-verb agreement' },
    { type: 'grammar', originalText: 'effecting', expectedFix: 'affecting', description: 'Wrong word: effecting → affecting (commonly confused)' },
    { type: 'spelling', originalText: 'potentail', expectedFix: 'potential', description: 'Misspelled: potentail → potential' },

    // Causes paragraph
    { type: 'grammar', originalText: 'cause of climate change are', expectedFix: 'cause of climate change is', description: 'Subject-verb agreement' },
    { type: 'spelling', originalText: 'particularily', expectedFix: 'particularly', description: 'Misspelled: particularily → particularly' },
    { type: 'grammar', originalText: 'scientists refered', expectedFix: 'scientists refer', description: 'Tense consistency' },
    { type: 'grammar', originalText: 'atmosphere have', expectedFix: 'atmosphere has', description: 'Subject-verb agreement' },

    // Effects paragraph
    { type: 'grammar', originalText: 'species is', expectedFix: 'species are', description: 'Subject-verb agreement' },
    { type: 'grammar', originalText: 'loosing', expectedFix: 'losing', description: 'Wrong word: loosing → losing (loosing means to set free)' },
    { type: 'grammar', originalText: 'reefs is', expectedFix: 'reefs are', description: 'Subject-verb agreement' },
    { type: 'spelling', originalText: 'tempertures', expectedFix: 'temperatures', description: 'Misspelled: tempertures → temperatures' },
    { type: 'grammar', originalText: 'are going extinct are', expectedFix: 'are going extinct is', description: 'Subject-verb agreement' },

    // Solutions paragraph
    { type: 'spelling', originalText: 'neccessary', expectedFix: 'necessary', description: 'Misspelled: neccessary → necessary' },
    { type: 'spelling', originalText: 'Goverments', expectedFix: 'Governments', description: 'Misspelled: Goverments → Governments' },
    { type: 'spelling', originalText: 'emmisions', expectedFix: 'emissions', description: 'Misspelled: emmisions → emissions' },
    { type: 'spelling', originalText: 'diffrence', expectedFix: 'difference', description: 'Misspelled: diffrence → difference' },
    { type: 'style', originalText: 'could potentially maybe', expectedFix: 'could', description: 'Redundant hedging words' },

    // Conclusion
    { type: 'grammar', originalText: 'a existential', expectedFix: 'an existential', description: 'Article: a → an before vowel' },
    { type: 'spelling', originalText: 'consquences', expectedFix: 'consequences', description: 'Misspelled: consquences → consequences' },
    { type: 'spelling', originalText: 'catostrophic', expectedFix: 'catastrophic', description: 'Misspelled: catostrophic → catastrophic' },
    { type: 'spelling', originalText: 'imperitive', expectedFix: 'imperative', description: 'Misspelled: imperitive → imperative' },
    { type: 'spelling', originalText: 'enviroment', expectedFix: 'environment', description: 'Misspelled: enviroment → environment' },
  ],
};

// ---------------------------------------------------------------------------
// Scenario 4: Creative Writing with Style Focus
// ---------------------------------------------------------------------------

export const scenario4_creativeWriting: TestScenario = {
  id: 'creative-writing',
  title: 'Creative Writing: Short Story Opening',
  description: 'A creative piece testing style, tone consistency, and common creative writing pitfalls.',
  typingSpeed: 'slow',
  paragraphs: [
    `The Last Train Home`,

    `The rain was falling down from the sky above as Sarah stood on the empty platform, waiting. She was very tired and exhausted from her long journey. The train was late, as usual, and she began to wonder if it would even come at all.`,

    `In the distance, she could hear the sound of the train approaching. It was making a loud noise as it came closer and closer. Sarah felt relieved. She picked up her heavy bag that was full of her belongings and prepared to board.`,

    `The train pulled into the station. It was old and rusty, with paint that was peeling off the sides. Sarah thought to herself that it had definately seen better days. She climbed aboard and found a seat by the window.`,

    `As the train departed, Sarah looked out at the city she was leaving behind. She was feeling sad but also hopeful about her new beginning. The buildings got smaller and smaller as the train picked up speed. Soon, there was nothing but open countryside.`,

    `Sarah closed her eyes and leaned back in her seat. She was thinking about everything that had happened. Its been a long year, she thought. But maybe, just maybe, things would be diffrent this time.`,
  ],
  expectedIssues: [
    // Paragraph 1 - redundancy
    { type: 'style', originalText: 'falling down from the sky above', expectedFix: 'falling', description: 'Redundant: rain falls down from sky by definition' },
    { type: 'style', originalText: 'very tired and exhausted', expectedFix: 'exhausted', description: 'Redundant: tired and exhausted mean the same' },
    { type: 'style', originalText: 'wonder if it would even come at all', expectedFix: 'wonder if it would come', description: 'Redundant: "even" and "at all"' },

    // Paragraph 2 - weak writing
    { type: 'style', originalText: 'making a loud noise', expectedFix: 'rumbling', description: 'Weak verb + generic noun' },
    { type: 'style', originalText: 'came closer and closer', expectedFix: 'approached', description: 'Wordiness' },
    { type: 'style', originalText: 'heavy bag that was full of her belongings', expectedFix: 'heavy bag of belongings', description: 'Wordiness' },

    // Paragraph 3
    { type: 'style', originalText: 'paint that was peeling off the sides', expectedFix: 'peeling paint', description: 'Wordiness' },
    { type: 'style', originalText: 'thought to herself', expectedFix: 'thought', description: 'Redundant: one can only think to oneself' },
    { type: 'spelling', originalText: 'definately', expectedFix: 'definitely', description: 'Misspelled: definately → definitely' },

    // Paragraph 4
    { type: 'style', originalText: 'was feeling sad but also hopeful', expectedFix: 'felt sad but hopeful', description: 'Weak verb: was feeling → felt' },
    { type: 'style', originalText: 'got smaller and smaller', expectedFix: 'shrank', description: 'Wordiness' },

    // Paragraph 5
    { type: 'grammar', originalText: 'Its been', expectedFix: "It's been", description: 'Missing apostrophe: Its → It\'s' },
    { type: 'spelling', originalText: 'diffrent', expectedFix: 'different', description: 'Misspelled: diffrent → different' },
  ],
};

// ---------------------------------------------------------------------------
// Scenario 5: Quick Notes with Common Typos
// ---------------------------------------------------------------------------

export const scenario5_quickNotes: TestScenario = {
  id: 'quick-notes',
  title: 'Quick Notes: Meeting Minutes',
  description: 'Rapid note-taking with typos and abbreviation-style writing.',
  typingSpeed: 'fast',
  paragraphs: [
    `Meeting Notes - Product Roadmap Disucssion`,

    `Attendees: John, Sarah, Mike, Lisa`,

    `Main points dicussed:
- Q1 launch timeline is agressive, may need to push to Q2
- Budget for maketing campain needs approval
- New hire starts next wendsday`,

    `Action items:
- John to finalize requirments doc by friday
- Sarah will schedual meeting with stakeholders
- Mike needs to reivew the technical specs
- Lisa to prepare presentaion for board`,

    `Next meeting: Febuary 15th at 2pm`,

    `Notes: Everyone agress that we need to move faster. The competiton is catching up. Lets make sure we dont loose momentum.`,
  ],
  expectedIssues: [
    { type: 'spelling', originalText: 'Disucssion', expectedFix: 'Discussion', description: 'Misspelled: Disucssion → Discussion' },
    { type: 'spelling', originalText: 'dicussed', expectedFix: 'discussed', description: 'Misspelled: dicussed → discussed' },
    { type: 'spelling', originalText: 'agressive', expectedFix: 'aggressive', description: 'Misspelled: agressive → aggressive' },
    { type: 'spelling', originalText: 'maketing', expectedFix: 'marketing', description: 'Misspelled: maketing → marketing' },
    { type: 'spelling', originalText: 'campain', expectedFix: 'campaign', description: 'Misspelled: campain → campaign' },
    { type: 'spelling', originalText: 'wendsday', expectedFix: 'Wednesday', description: 'Misspelled: wendsday → Wednesday' },
    { type: 'spelling', originalText: 'requirments', expectedFix: 'requirements', description: 'Misspelled: requirments → requirements' },
    { type: 'spelling', originalText: 'schedual', expectedFix: 'schedule', description: 'Misspelled: schedual → schedule' },
    { type: 'spelling', originalText: 'reivew', expectedFix: 'review', description: 'Misspelled: reivew → review' },
    { type: 'spelling', originalText: 'presentaion', expectedFix: 'presentation', description: 'Misspelled: presentaion → presentation' },
    { type: 'spelling', originalText: 'Febuary', expectedFix: 'February', description: 'Misspelled: Febuary → February' },
    { type: 'spelling', originalText: 'agress', expectedFix: 'agrees', description: 'Misspelled: agress → agrees' },
    { type: 'spelling', originalText: 'competiton', expectedFix: 'competition', description: 'Misspelled: competiton → competition' },
    { type: 'punctuation', originalText: 'Lets', expectedFix: "Let's", description: 'Missing apostrophe' },
    { type: 'punctuation', originalText: 'dont', expectedFix: "don't", description: 'Missing apostrophe' },
    { type: 'grammar', originalText: 'loose', expectedFix: 'lose', description: 'Wrong word: loose → lose (loose is an adjective)' },
  ],
};

// ---------------------------------------------------------------------------
// Scenario 6: Technical Documentation
// ---------------------------------------------------------------------------

export const scenario6_technicalDoc: TestScenario = {
  id: 'technical-doc',
  title: 'Technical Documentation: API Guide',
  description: 'Technical writing with precision requirements.',
  typingSpeed: 'normal',
  paragraphs: [
    `API Authentification Guide`,

    `This document describes how to autheticate with our REST API. All requests must include a valid API key in the header.`,

    `Getting Started`,

    `To begin, you will need to retreive your API key from the developer dashboard. Navigate to Settings > API Keys and click "Generate New Key". Make sure to copy the key immediatly, as it will only be displayed once.`,

    `Making Requests`,

    `Each request should include the following headers:
- Authorization: Bearer YOUR_API_KEY
- Content-Type: applicaton/json`,

    `The API returns data in JSON format. Sucessful requests will return a 200 status code, while errors will return approriate error codes (400 for bad requests, 401 for unathorized, 500 for server errors).`,

    `Rate Limiting`,

    `The API is limited to 100 requests per minuet. If you exceed this limit, you will recieve a 429 status code. Implement exponental backoff to handle rate limiting gracefully.`,

    `Troubleshooting`,

    `If your requests are failling, check the following:
- Ensure your API key is valid and hasnt expired
- Verify the request URL is correct
- Check that your JSON payload is propperly formatted`,
  ],
  expectedIssues: [
    { type: 'spelling', originalText: 'Authentification', expectedFix: 'Authentication', description: 'Misspelled: Authentification → Authentication' },
    { type: 'spelling', originalText: 'autheticate', expectedFix: 'authenticate', description: 'Misspelled: autheticate → authenticate' },
    { type: 'spelling', originalText: 'retreive', expectedFix: 'retrieve', description: 'Misspelled: retreive → retrieve' },
    { type: 'spelling', originalText: 'immediatly', expectedFix: 'immediately', description: 'Misspelled: immediatly → immediately' },
    { type: 'spelling', originalText: 'applicaton', expectedFix: 'application', description: 'Misspelled: applicaton → application' },
    { type: 'spelling', originalText: 'Sucessful', expectedFix: 'Successful', description: 'Misspelled: Sucessful → Successful' },
    { type: 'spelling', originalText: 'approriate', expectedFix: 'appropriate', description: 'Misspelled: approriate → appropriate' },
    { type: 'spelling', originalText: 'unathorized', expectedFix: 'unauthorized', description: 'Misspelled: unathorized → unauthorized' },
    { type: 'grammar', originalText: 'minuet', expectedFix: 'minute', description: 'Wrong word: minuet → minute (minuet is a dance)' },
    { type: 'spelling', originalText: 'recieve', expectedFix: 'receive', description: 'Misspelled: recieve → receive' },
    { type: 'spelling', originalText: 'exponental', expectedFix: 'exponential', description: 'Misspelled: exponental → exponential' },
    { type: 'spelling', originalText: 'failling', expectedFix: 'failing', description: 'Misspelled: failling → failing' },
    { type: 'punctuation', originalText: 'hasnt', expectedFix: "hasn't", description: 'Missing apostrophe' },
    { type: 'spelling', originalText: 'propperly', expectedFix: 'properly', description: 'Misspelled: propperly → properly' },
  ],
};

// ---------------------------------------------------------------------------
// Scenario 7: Long Paste - Full Article (simulates pasting from clipboard)
// ---------------------------------------------------------------------------

export const scenario7_longPaste: TestScenario = {
  id: 'long-paste',
  title: 'Long Paste: Full Article',
  description: 'Simulates pasting a complete article at once (instant paste, no typing simulation).',
  typingSpeed: 'fast', // Will be treated as instant paste
  paragraphs: [
    `The Rise and Fall of Social Media Giants: A Comprehesive Analysis

In the past two decades, social media has transformed from a niche hobby to a dominent force in global communication. This article examins the trajectories of major platforms and what there futures might hold.

The Early Days

When Facebook launched in 2004, few could have predicted it's eventual impact. The platform started as a simple way for college students to connect, but quickly grew into something much bigger. MySpace, which was dominent at the time, failed to adapt and eventualy faded into obscurity.

The Mobile Revolution

The introduction of smartphones fundamentaly changed how people interacted with social media. Platforms that didnt adapt quickly, like Facebook's early competitors, were left behind. Instagram, which launched in 2010, was built for mobile from the begining and quickly gained traction.

Twitter, orginally designed for desktop, had to completly rethink its interface for mobile users. The transition wasnt seamless, and the company struggled with monitization for years. Despite these challanges, Twitter remained relevent due to its unique real-time nature.

The Rise of Video

YouTube established itself as the dominent video platform early on, but challengers eventually emerged. TikTok, launched internationaly in 2018, took the world by storm with its short-form video format. The platforms algorithim proved remarkably effective at keeping users engaged.

Traditional platforms scrambled to respond. Instagram introduced Reels, YouTube launched Shorts, and even LinkedIn experimented with video content. The competiton drove rapid inovation across the industry.

Privacy Concerns and Regulation

As social media grew, so did concerns about privacy and data collection. The Cambridge Analytica scandel in 2018 brought these issues to the forfront of public concsiousness. Goverments around the world began implementing stricter regulations.

The European Union's GDPR set a new standard for data protection, and other regions followed suit. Companies had to invest heavily in compliance, which affected there bottom lines. Smaller platforms struggled to meet these requirements, leading to further market consolidation.

The Future Outlook

Looking ahead, several trends seem likely to shape social media's evolution. Artificial inteligence will play an increasingly important role in content moderation and personalization. Virtual reality and augmented reality may create entirely new forms of social interaction.

However, the industry also faces significent challenges. User growth in developed markets has largely plateaued, forcing platforms to look elsewhere for expansion. Regulatary pressures continue to mount, and public trust has been erroded by years of controversies.

Conclusion

The social media landscape has undergone tremendous change since the early days of MySpace and Facebook. While some platforms have thrived, others have fallen by the wayside. The companies that succeed going foward will be those that can adapt to changing user preferences, navigate complex regulatary environments, and maintain public trust.

The next decade promises to be just as transformitive as the last. Wether through new technologies or new platforms, social media will continue to evolve in ways we cant yet imagine.`,
  ],
  expectedIssues: [
    { type: 'spelling', originalText: 'Comprehesive', expectedFix: 'Comprehensive', description: 'Misspelled' },
    { type: 'spelling', originalText: 'dominent', expectedFix: 'dominant', description: 'Misspelled' },
    { type: 'spelling', originalText: 'examins', expectedFix: 'examines', description: 'Misspelled' },
    { type: 'grammar', originalText: 'there futures', expectedFix: 'their futures', description: 'Wrong word: there → their' },
    { type: 'grammar', originalText: "it's eventual", expectedFix: 'its eventual', description: 'Wrong: it\'s → its (possessive)' },
    { type: 'spelling', originalText: 'eventualy', expectedFix: 'eventually', description: 'Misspelled' },
    { type: 'spelling', originalText: 'fundamentaly', expectedFix: 'fundamentally', description: 'Misspelled' },
    { type: 'punctuation', originalText: 'didnt', expectedFix: "didn't", description: 'Missing apostrophe' },
    { type: 'spelling', originalText: 'begining', expectedFix: 'beginning', description: 'Misspelled' },
    { type: 'spelling', originalText: 'orginally', expectedFix: 'originally', description: 'Misspelled' },
    { type: 'spelling', originalText: 'completly', expectedFix: 'completely', description: 'Misspelled' },
    { type: 'punctuation', originalText: 'wasnt', expectedFix: "wasn't", description: 'Missing apostrophe' },
    { type: 'spelling', originalText: 'monitization', expectedFix: 'monetization', description: 'Misspelled' },
    { type: 'spelling', originalText: 'challanges', expectedFix: 'challenges', description: 'Misspelled' },
    { type: 'spelling', originalText: 'relevent', expectedFix: 'relevant', description: 'Misspelled' },
    { type: 'spelling', originalText: 'internationaly', expectedFix: 'internationally', description: 'Misspelled' },
    { type: 'spelling', originalText: 'algorithim', expectedFix: 'algorithm', description: 'Misspelled' },
    { type: 'spelling', originalText: 'competiton', expectedFix: 'competition', description: 'Misspelled' },
    { type: 'spelling', originalText: 'inovation', expectedFix: 'innovation', description: 'Misspelled' },
    { type: 'spelling', originalText: 'scandel', expectedFix: 'scandal', description: 'Misspelled' },
    { type: 'spelling', originalText: 'forfront', expectedFix: 'forefront', description: 'Misspelled' },
    { type: 'spelling', originalText: 'concsiousness', expectedFix: 'consciousness', description: 'Misspelled' },
    { type: 'spelling', originalText: 'Goverments', expectedFix: 'Governments', description: 'Misspelled' },
    { type: 'grammar', originalText: 'there bottom', expectedFix: 'their bottom', description: 'Wrong word: there → their' },
    { type: 'spelling', originalText: 'inteligence', expectedFix: 'intelligence', description: 'Misspelled' },
    { type: 'spelling', originalText: 'significent', expectedFix: 'significant', description: 'Misspelled' },
    { type: 'spelling', originalText: 'Regulatary', expectedFix: 'Regulatory', description: 'Misspelled' },
    { type: 'spelling', originalText: 'erroded', expectedFix: 'eroded', description: 'Misspelled' },
    { type: 'spelling', originalText: 'foward', expectedFix: 'forward', description: 'Misspelled' },
    { type: 'spelling', originalText: 'regulatary', expectedFix: 'regulatory', description: 'Misspelled' },
    { type: 'spelling', originalText: 'transformitive', expectedFix: 'transformative', description: 'Misspelled' },
    { type: 'grammar', originalText: 'Wether', expectedFix: 'Whether', description: 'Wrong word: Wether → Whether (wether is a castrated ram)' },
    { type: 'punctuation', originalText: 'cant', expectedFix: "can't", description: 'Missing apostrophe' },
  ],
};

// ---------------------------------------------------------------------------
// Scenario 8: Very Short Text (tweets, headlines)
// ---------------------------------------------------------------------------

export const scenario8_shortText: TestScenario = {
  id: 'short-text',
  title: 'Short Text: Headlines & Tweets',
  description: 'Very short snippets to test minimum viable detection.',
  typingSpeed: 'fast',
  paragraphs: [
    `Breaking: Major earthquake hits pacific region`,
    `Just finnished reading the best book ever!!!`,
    `The goverment announces new policy changes`,
    `Why your probaly making this common mistake`,
    `Scientists make groundbreaking discovary`,
    `This is absolutly incredible news`,
    `The companys stock price drops dramaticaly`,
  ],
  expectedIssues: [
    { type: 'spelling', originalText: 'finnished', expectedFix: 'finished', description: 'Misspelled' },
    { type: 'spelling', originalText: 'goverment', expectedFix: 'government', description: 'Misspelled' },
    { type: 'spelling', originalText: 'probaly', expectedFix: 'probably', description: 'Misspelled' },
    { type: 'spelling', originalText: 'discovary', expectedFix: 'discovery', description: 'Misspelled' },
    { type: 'spelling', originalText: 'absolutly', expectedFix: 'absolutely', description: 'Misspelled' },
    { type: 'punctuation', originalText: 'companys', expectedFix: "company's", description: 'Missing apostrophe' },
    { type: 'spelling', originalText: 'dramaticaly', expectedFix: 'dramatically', description: 'Misspelled' },
  ],
};

// ---------------------------------------------------------------------------
// Scenario 9: Legal/Formal Document
// ---------------------------------------------------------------------------

export const scenario9_legalDocument: TestScenario = {
  id: 'legal-document',
  title: 'Legal Document: Terms of Service',
  description: 'Formal legal writing with precision requirements.',
  typingSpeed: 'slow',
  paragraphs: [
    `TERMS OF SERVICE AGREEMENT

This Terms of Service Agreement ("Agreement") is entered into as of the date of acceptance ("Effective Date") by and between the Company ("Provider") and the user ("Client").

1. SERVICES

The Provider agrees to provide the following services: Software as a Service (SaaS) access to the platforms functionalty, as described in Schedule A. The Client aknowledges that the services are provided "as is" and that the Provider makes no waranties, express or implied.

2. PAYMENT TERMS

The Client shall pay all fees in acordance with the pricing schedule. Payment is due within thirty (30) days of invoice reciept. Late payments will incur intrest at a rate of 1.5% per month or the maximum rate permited by law, whichever is less.

3. CONFIDENTALITY

Each party agrees to maintain the confidentialty of the other party's propriatary information. This obligation shall survive the termination of this Agreement for a period of five (5) years. Confidential information does not include information that becomes publically available through no fault of the recieving party.

4. LIMITATION OF LIABLITY

In no event shall either party be liable for any consequental, incidential, indirect, special, or punative damages. The total liabilty of either party shall not exceed the fees paid during the twelve (12) month period preceeding the claim.

5. TERMINATION

Either party may terminate this Agreement with thirty (30) days writen notice. Upon termination, the Client shall pay all outstanding fees and return all Provider materials. The Provider shall provide reasonable assitance in transitioning the Client's data.

This Agreement constitues the entire agreement between the parties and supercedes all prior negotiations, representations, and agreements.`,
  ],
  expectedIssues: [
    { type: 'punctuation', originalText: 'platforms functionalty', expectedFix: "platform's functionality", description: 'Missing apostrophe + misspelling' },
    { type: 'spelling', originalText: 'functionalty', expectedFix: 'functionality', description: 'Misspelled' },
    { type: 'spelling', originalText: 'aknowledges', expectedFix: 'acknowledges', description: 'Misspelled' },
    { type: 'spelling', originalText: 'waranties', expectedFix: 'warranties', description: 'Misspelled' },
    { type: 'spelling', originalText: 'acordance', expectedFix: 'accordance', description: 'Misspelled' },
    { type: 'spelling', originalText: 'reciept', expectedFix: 'receipt', description: 'Misspelled' },
    { type: 'spelling', originalText: 'intrest', expectedFix: 'interest', description: 'Misspelled' },
    { type: 'spelling', originalText: 'permited', expectedFix: 'permitted', description: 'Misspelled' },
    { type: 'spelling', originalText: 'confidentialty', expectedFix: 'confidentiality', description: 'Misspelled' },
    { type: 'spelling', originalText: 'propriatary', expectedFix: 'proprietary', description: 'Misspelled' },
    { type: 'spelling', originalText: 'publically', expectedFix: 'publicly', description: 'Misspelled' },
    { type: 'spelling', originalText: 'recieving', expectedFix: 'receiving', description: 'Misspelled' },
    { type: 'spelling', originalText: 'LIABLITY', expectedFix: 'LIABILITY', description: 'Misspelled' },
    { type: 'spelling', originalText: 'consequental', expectedFix: 'consequential', description: 'Misspelled' },
    { type: 'spelling', originalText: 'incidential', expectedFix: 'incidental', description: 'Misspelled' },
    { type: 'spelling', originalText: 'punative', expectedFix: 'punitive', description: 'Misspelled' },
    { type: 'spelling', originalText: 'liabilty', expectedFix: 'liability', description: 'Misspelled' },
    { type: 'spelling', originalText: 'preceeding', expectedFix: 'preceding', description: 'Misspelled' },
    { type: 'spelling', originalText: 'writen', expectedFix: 'written', description: 'Misspelled' },
    { type: 'spelling', originalText: 'assitance', expectedFix: 'assistance', description: 'Misspelled' },
    { type: 'spelling', originalText: 'constitues', expectedFix: 'constitutes', description: 'Misspelled' },
    { type: 'spelling', originalText: 'supercedes', expectedFix: 'supersedes', description: 'Misspelled' },
  ],
};

// ---------------------------------------------------------------------------
// Scenario 10: Medical/Healthcare Writing
// ---------------------------------------------------------------------------

export const scenario10_medicalWriting: TestScenario = {
  id: 'medical-writing',
  title: 'Medical Writing: Patient Summary',
  description: 'Healthcare documentation with technical terminology.',
  typingSpeed: 'normal',
  paragraphs: [
    `Patient Summary Report

Patient Name: John Doe
Date of Birth: January 15, 1965
Medical Record Number: 12345678

Chief Complaint:
The patient presents with persistant chest pain and shortness of breathe for the past three days. Symtoms are exacerbated by physical activity and partially releived by rest.

History of Present Illness:
Mr. Doe is a 58-year-old male with a history of hypertention, hyperlipidemia, and Type 2 diabeties. He reports that the chest pain began suddenly while climbing stairs. The pain is described as a presure sensation in the center of his chest, radiating to his left arm. He denies nausea, vomiting, or diaphorisis.

Physical Examination:
- Blood presure: 150/95 mmHg
- Heart rate: 88 beats per minuet
- Respitory rate: 18 breaths per minute
- Temperature: 98.6°F
- Oxygen sateration: 96% on room air

The cardiac examintaion reveals regular rate and rhythm with no murmers. Lungs are clear to auscultaion bilaterally. No peripheral edema is noted.

Assessment and Plan:
1. Acute coronary syndrom cannot be ruled out. Will obtain serial troponins and ECG.
2. Continue current antihypertensives. Consider adding beta-blocker if not contraindicated.
3. Patient to be admited for observation and further workup.
4. Cardiology consult has been requested for further managment.

The patient has been counceled about the importance of medication adherance and lifestyle modifications.`,
  ],
  expectedIssues: [
    { type: 'spelling', originalText: 'persistant', expectedFix: 'persistent', description: 'Misspelled' },
    { type: 'grammar', originalText: 'breathe', expectedFix: 'breath', description: 'Wrong word: breathe (verb) → breath (noun)' },
    { type: 'spelling', originalText: 'Symtoms', expectedFix: 'Symptoms', description: 'Misspelled' },
    { type: 'spelling', originalText: 'releived', expectedFix: 'relieved', description: 'Misspelled' },
    { type: 'spelling', originalText: 'hypertention', expectedFix: 'hypertension', description: 'Misspelled' },
    { type: 'spelling', originalText: 'diabeties', expectedFix: 'diabetes', description: 'Misspelled' },
    { type: 'spelling', originalText: 'presure', expectedFix: 'pressure', description: 'Misspelled' },
    { type: 'spelling', originalText: 'diaphorisis', expectedFix: 'diaphoresis', description: 'Misspelled' },
    { type: 'spelling', originalText: 'presure', expectedFix: 'pressure', description: 'Misspelled' },
    { type: 'spelling', originalText: 'minuet', expectedFix: 'minute', description: 'Wrong word' },
    { type: 'spelling', originalText: 'Respitory', expectedFix: 'Respiratory', description: 'Misspelled' },
    { type: 'spelling', originalText: 'sateration', expectedFix: 'saturation', description: 'Misspelled' },
    { type: 'spelling', originalText: 'examintaion', expectedFix: 'examination', description: 'Misspelled' },
    { type: 'spelling', originalText: 'murmers', expectedFix: 'murmurs', description: 'Misspelled' },
    { type: 'spelling', originalText: 'auscultaion', expectedFix: 'auscultation', description: 'Misspelled' },
    { type: 'spelling', originalText: 'syndrom', expectedFix: 'syndrome', description: 'Misspelled' },
    { type: 'spelling', originalText: 'admited', expectedFix: 'admitted', description: 'Misspelled' },
    { type: 'spelling', originalText: 'managment', expectedFix: 'management', description: 'Misspelled' },
    { type: 'spelling', originalText: 'counceled', expectedFix: 'counseled', description: 'Misspelled' },
    { type: 'spelling', originalText: 'adherance', expectedFix: 'adherence', description: 'Misspelled' },
  ],
};

// ---------------------------------------------------------------------------
// Scenario 11: Incremental Edit (simulates editing existing text)
// ---------------------------------------------------------------------------

export const scenario11_incrementalEdit: TestScenario = {
  id: 'incremental-edit',
  title: 'Incremental Edit: Revising a Draft',
  description: 'Simulates making small edits to existing text over time.',
  typingSpeed: 'slow',
  paragraphs: [
    // Each paragraph represents a revision state
    `The project was completed on time.`,
    `The project was completed on time and under budget.`,
    `The project was completed on time and under budget, which suprised everyone.`,
    `The project was succesfully completed on time and under budget, which suprised everyone.`,
    `The project was succesfully completed on time and under budget, which suprised everyone on the team.`,
    `The project was succesfully completed on time and under budget, which suprised everyone on the team. The stakeholders was very pleased.`,
    `The project was succesfully completed on time and under budget, which suprised everyone on the team. The stakeholders was very pleased with the results.`,
    `The project was succesfully completed on time and under budget, which suprised everyone on the team. The stakeholders was very pleased with the results. We definately exceeded expectations.`,
  ],
  expectedIssues: [
    { type: 'spelling', originalText: 'suprised', expectedFix: 'surprised', description: 'Misspelled' },
    { type: 'spelling', originalText: 'succesfully', expectedFix: 'successfully', description: 'Misspelled' },
    { type: 'grammar', originalText: 'stakeholders was', expectedFix: 'stakeholders were', description: 'Subject-verb agreement' },
    { type: 'spelling', originalText: 'definately', expectedFix: 'definitely', description: 'Misspelled' },
  ],
};

// ---------------------------------------------------------------------------
// Scenario 12: Mixed Language / Names
// ---------------------------------------------------------------------------

export const scenario12_mixedContent: TestScenario = {
  id: 'mixed-content',
  title: 'Mixed Content: International Business',
  description: 'Content with foreign names, places, and terms that should not be flagged.',
  typingSpeed: 'normal',
  paragraphs: [
    `International Business Report

Our company has expanded operations to several new markets this quater. Here is a summary of our international activites:

Europe:
We have established partnerships with companies in München, Germany and Lyon, France. Our liaison, François Müller, has been instrumental in these negociations. The results have been very successfull so far.

Asia-Pacific:
Our Tokyo office, led by Takeshi Yamamoto, has seen tremendous growth. We have also expanded into Seoul, South Korea, where we partnered with Kim Industries. The cultural diffrences required some adjustment, but our team adapted quickley.

Latin America:
Operations in São Paulo, Brasil have exceeded expectations. Our regional director, María García, reports that revenue has increased by 40%. However, we are still facing some challanges with local regulations.

Middle East:
We recently opened an office in Dubai, United Arab Emirates. Mohammed Al-Rashid will be heading the regional operations. The market potencial here is enormous.

Summary:
Overall, our international expansion has been a sucess. We will continue to persue growth opportunities in these regions. The next fiscal year will be crucial for consolidating our global precense.`,
  ],
  expectedIssues: [
    { type: 'spelling', originalText: 'quater', expectedFix: 'quarter', description: 'Misspelled' },
    { type: 'spelling', originalText: 'activites', expectedFix: 'activities', description: 'Misspelled' },
    { type: 'spelling', originalText: 'negociations', expectedFix: 'negotiations', description: 'Misspelled' },
    { type: 'spelling', originalText: 'successfull', expectedFix: 'successful', description: 'Misspelled' },
    { type: 'spelling', originalText: 'diffrences', expectedFix: 'differences', description: 'Misspelled' },
    { type: 'spelling', originalText: 'quickley', expectedFix: 'quickly', description: 'Misspelled' },
    { type: 'spelling', originalText: 'Brasil', expectedFix: 'Brazil', description: 'English spelling: Brasil → Brazil' },
    { type: 'spelling', originalText: 'challanges', expectedFix: 'challenges', description: 'Misspelled' },
    { type: 'spelling', originalText: 'potencial', expectedFix: 'potential', description: 'Misspelled' },
    { type: 'spelling', originalText: 'sucess', expectedFix: 'success', description: 'Misspelled' },
    { type: 'spelling', originalText: 'persue', expectedFix: 'pursue', description: 'Misspelled' },
    { type: 'spelling', originalText: 'precense', expectedFix: 'presence', description: 'Misspelled' },
    // Note: Foreign names like München, François, São Paulo should NOT be flagged
  ],
};

// ---------------------------------------------------------------------------
// Scenario 13: Code-Mixed Content (Documentation with code)
// ---------------------------------------------------------------------------

export const scenario13_codeDocumentation: TestScenario = {
  id: 'code-documentation',
  title: 'Code Documentation: Developer Guide',
  description: 'Technical documentation with code snippets that should not be checked.',
  typingSpeed: 'normal',
  paragraphs: [
    `Developer Guide: Building Your First Application

This guide will walk you through creating your first aplication using our framework. By the end, you will have a fully funtional web application.

Prerequisites:
- Node.js version 16 or higher
- npm or yarn package manger
- Basic knowledge of JavaScript

Step 1: Installation

First, install the framework using npm:
npm install @myframework/core

Or if you perfer yarn:
yarn add @myframework/core

Step 2: Project Setup

Create a new file called app.js and add the following code. This initilizes the application:

The configuration object accepts several paramaters:
- port: The port number for the server (defualt: 3000)
- debug: Enable debug mode (defualt: false)
- timeout: Request timeout in miliseconds

Step 3: Running the Application

Start your application with the following comand:
node app.js

You should see the message "Server runing on port 3000" in your console.

Troubleshooting

If you encounter the error "Module not found", make sure you have ran npm install first. This is a common misstake for beginers.

For more advanced configuraton options, please refer to the API documention.`,
  ],
  expectedIssues: [
    { type: 'spelling', originalText: 'aplication', expectedFix: 'application', description: 'Misspelled' },
    { type: 'spelling', originalText: 'funtional', expectedFix: 'functional', description: 'Misspelled' },
    { type: 'spelling', originalText: 'manger', expectedFix: 'manager', description: 'Misspelled' },
    { type: 'spelling', originalText: 'perfer', expectedFix: 'prefer', description: 'Misspelled' },
    { type: 'spelling', originalText: 'initilizes', expectedFix: 'initializes', description: 'Misspelled' },
    { type: 'spelling', originalText: 'paramaters', expectedFix: 'parameters', description: 'Misspelled' },
    { type: 'spelling', originalText: 'defualt', expectedFix: 'default', description: 'Misspelled' },
    { type: 'spelling', originalText: 'miliseconds', expectedFix: 'milliseconds', description: 'Misspelled' },
    { type: 'spelling', originalText: 'comand', expectedFix: 'command', description: 'Misspelled' },
    { type: 'spelling', originalText: 'runing', expectedFix: 'running', description: 'Misspelled' },
    { type: 'grammar', originalText: 'have ran', expectedFix: 'have run', description: 'Past participle: ran → run' },
    { type: 'spelling', originalText: 'misstake', expectedFix: 'mistake', description: 'Misspelled' },
    { type: 'spelling', originalText: 'beginers', expectedFix: 'beginners', description: 'Misspelled' },
    { type: 'spelling', originalText: 'configuraton', expectedFix: 'configuration', description: 'Misspelled' },
    { type: 'spelling', originalText: 'documention', expectedFix: 'documentation', description: 'Misspelled' },
  ],
};

// ---------------------------------------------------------------------------
// Scenario 14: Stream of Consciousness (minimal punctuation)
// ---------------------------------------------------------------------------

export const scenario14_streamOfConsciousness: TestScenario = {
  id: 'stream-of-consciousness',
  title: 'Stream of Consciousness: Journal Entry',
  description: 'Informal writing with intentionally loose punctuation.',
  typingSpeed: 'fast',
  paragraphs: [
    `Today was one of those days where everything just seemed to go wrong from the moment I woke up. First the alarm didnt go off so I was already running late then I couldnt find my keys anywhere and spent like 20 minutes looking for them only to find them in my jacket pocket where I always put them.`,

    `Got to work and my computer decided it needed to update right in the middle of an important meeting can you beleive it. My boss wasnt happy about that at all. I tried to explain but he just gave me that look you know the one that says your in trouble.`,

    `Lunch was dissapointing too the cafeteria was out of everything good so I ended up with a sad looking salad that tasted like nothing. I really need to start bringing my own food but I never seem to have the time or energy to prepare anything in the morning.`,

    `The afternoon went a bit better atleast. I finally finished that report Ive been working on for weeks. Its not perfect but its done and thats what matters right. My coworker Sarah said it looked good which made me feel alot better about it.`,

    `Now Im home and absolutley exhausted. I should probly exercise or do something productive but honestly Im just going to watch TV and go to bed early. Tommorow is another day and hopefully itll be better than today was.`,
  ],
  expectedIssues: [
    { type: 'punctuation', originalText: 'didnt', expectedFix: "didn't", description: 'Missing apostrophe' },
    { type: 'punctuation', originalText: 'couldnt', expectedFix: "couldn't", description: 'Missing apostrophe' },
    { type: 'spelling', originalText: 'beleive', expectedFix: 'believe', description: 'Misspelled' },
    { type: 'punctuation', originalText: 'wasnt', expectedFix: "wasn't", description: 'Missing apostrophe' },
    { type: 'grammar', originalText: 'your in trouble', expectedFix: "you're in trouble", description: 'Wrong word: your → you\'re' },
    { type: 'spelling', originalText: 'dissapointing', expectedFix: 'disappointing', description: 'Misspelled' },
    { type: 'spelling', originalText: 'atleast', expectedFix: 'at least', description: 'Should be two words' },
    { type: 'punctuation', originalText: 'Ive', expectedFix: "I've", description: 'Missing apostrophe' },
    { type: 'punctuation', originalText: 'Its', expectedFix: "It's", description: 'Missing apostrophe' },
    { type: 'punctuation', originalText: 'its done', expectedFix: "it's done", description: 'Missing apostrophe' },
    { type: 'punctuation', originalText: 'thats', expectedFix: "that's", description: 'Missing apostrophe' },
    { type: 'spelling', originalText: 'alot', expectedFix: 'a lot', description: 'Should be two words' },
    { type: 'punctuation', originalText: 'Im', expectedFix: "I'm", description: 'Missing apostrophe' },
    { type: 'spelling', originalText: 'absolutley', expectedFix: 'absolutely', description: 'Misspelled' },
    { type: 'spelling', originalText: 'probly', expectedFix: 'probably', description: 'Misspelled' },
    { type: 'spelling', originalText: 'Tommorow', expectedFix: 'Tomorrow', description: 'Misspelled' },
    { type: 'punctuation', originalText: 'itll', expectedFix: "it'll", description: 'Missing apostrophe' },
  ],
};

// ---------------------------------------------------------------------------
// Scenario 15: Perfect Text (no errors - control test)
// ---------------------------------------------------------------------------

export const scenario15_perfectText: TestScenario = {
  id: 'perfect-text',
  title: 'Control Test: Perfect Text',
  description: 'Text with no errors to test for false positives.',
  typingSpeed: 'normal',
  paragraphs: [
    `The Art of Clear Writing`,

    `Writing clearly is a skill that can be learned and improved with practice. The best writers understand that their primary goal is to communicate ideas effectively, not to impress readers with complex vocabulary or convoluted sentences.`,

    `When we write, we should always consider our audience. What do they already know? What do they need to learn? How can we present information in a way that is both accessible and engaging? These questions should guide every writing decision we make.`,

    `Good writing is often invisible. When prose flows naturally and ideas connect seamlessly, readers focus on the content rather than the writing itself. This is the mark of true mastery.`,

    `Remember that revision is where good writing becomes great writing. First drafts are meant to capture ideas; subsequent drafts are meant to refine them. Don't be afraid to cut unnecessary words, restructure paragraphs, or rethink your entire approach if needed.`,

    `In the end, clear writing serves the reader above all else. When we prioritize clarity over cleverness, we create work that truly communicates.`,
  ],
  expectedIssues: [
    // No issues expected - this is a control test
  ],
};

// ---------------------------------------------------------------------------
// Scenario 16: Grammarly False Positive Test - Academic Jargon
// Based on research showing Grammarly over-flags technical/academic terms
// ---------------------------------------------------------------------------

export const scenario16_academicJargon: TestScenario = {
  id: 'academic-jargon',
  title: 'Grammarly Issue: Academic Jargon',
  description: 'Academic writing with specialized terminology that grammar checkers often incorrectly flag.',
  typingSpeed: 'normal',
  paragraphs: [
    `Methodological Considerations in Qualitative Research

The epistemological underpinnings of this study are rooted in social constructionism. We employ a phenomenological approach to understand the lived experiances of participants, utilizing semi-structured interviews as our primary data collection method.

The hermeneutic analysis revealed several emergent themes. The iterative nature of qualitative inquiry necessitates reflexivity on the part of the resercher. Throughout the study, we maintained an audit trail to ensure the trustworthyness of our findings.

Triangulation was achieved through memeber checking, peer debriefing, and the examination of multiple data sources. The thick description provided enables transferability to similar contexts. The ontological assumptions guiding this research aknowledge the multiplicity of constructed realities.

Theoretical saturation was reached after conducting fifteen interviews. The axial coding process faciliated the identification of core categories and their interrelationships. The resulting grounded theory offers a substantive contribution to the extant literature.`,
  ],
  expectedIssues: [
    // These are actual errors - the technical terms themselves should NOT be flagged
    { type: 'spelling', originalText: 'experiances', expectedFix: 'experiences', description: 'Misspelled' },
    { type: 'spelling', originalText: 'resercher', expectedFix: 'researcher', description: 'Misspelled' },
    { type: 'spelling', originalText: 'trustworthyness', expectedFix: 'trustworthiness', description: 'Misspelled' },
    { type: 'spelling', originalText: 'memeber', expectedFix: 'member', description: 'Misspelled' },
    { type: 'spelling', originalText: 'aknowledge', expectedFix: 'acknowledge', description: 'Misspelled' },
    { type: 'spelling', originalText: 'faciliated', expectedFix: 'facilitated', description: 'Misspelled' },
    // Note: Terms like "epistemological", "phenomenological", "hermeneutic", "ontological",
    // "axial coding", "grounded theory" should NOT be flagged as they are valid academic terms
  ],
};

// ---------------------------------------------------------------------------
// Scenario 17: Grammarly Issue - Optional Commas
// Based on research showing over-flagging of comma usage
// ---------------------------------------------------------------------------

export const scenario17_optionalCommas: TestScenario = {
  id: 'optional-commas',
  title: 'Grammarly Issue: Optional Comma Usage',
  description: 'Text with debatable comma usage that grammar checkers often incorrectly flag.',
  typingSpeed: 'normal',
  paragraphs: [
    `The Oxford Comma Debate

Some writers always use the Oxford comma and others do not. Both approaches are gramatically acceptable in most style guides. The key is consistancy throughout a document.

In the sentence "I love my parents, Batman and Wonder Woman" the meaning changes depending on whether you include the final comma. Without it some readers might think your parents are Batman and Wonder Woman.

However in many cases the Oxford comma is purely optional. For example "I bought apples, oranges and bananas" is perfectly clear without the extra comma. The fruit items are unambigous.

The Chicago Manual of Style recomends the Oxford comma while the AP Stylebook does not require it. Professional writers should know there style guide's preference and follow it consistantly.`,
  ],
  expectedIssues: [
    // Actual errors
    { type: 'spelling', originalText: 'gramatically', expectedFix: 'grammatically', description: 'Misspelled' },
    { type: 'spelling', originalText: 'consistancy', expectedFix: 'consistency', description: 'Misspelled' },
    { type: 'spelling', originalText: 'unambigous', expectedFix: 'unambiguous', description: 'Misspelled' },
    { type: 'spelling', originalText: 'recomends', expectedFix: 'recommends', description: 'Misspelled' },
    { type: 'grammar', originalText: 'there style', expectedFix: 'their style', description: 'Wrong word: there → their' },
    { type: 'spelling', originalText: 'consistantly', expectedFix: 'consistently', description: 'Misspelled' },
    // Note: The optional commas in this text should NOT be flagged as errors
  ],
};

// ---------------------------------------------------------------------------
// Scenario 18: Grammarly Issue - Quotations and Dialogue
// Based on research showing flags for quoted material
// ---------------------------------------------------------------------------

export const scenario18_quotationsDialogue: TestScenario = {
  id: 'quotations-dialogue',
  title: 'Grammarly Issue: Quotations & Dialogue',
  description: 'Content with quotations that grammar checkers should not modify.',
  typingSpeed: 'normal',
  paragraphs: [
    `Interview Transcript Analysis

When asked about their experiance, Participant 3 stated: "I ain't never seen nothing like it before." This use of double negatives, while non-standard, reflects the participant's authentic voice.

The researcher noted that many participants used coloquial expressions. For instance, Participant 7 remarked: "It's like, you know, whatever happens happens." Such informal language provides valuable insight into everyday discourse patterns.

Dr. Smith's analysis of the data concludes: "The participants' language choices, however unconventional, reveal important cultural nuances." She further notes that "gonna" and "wanna" are perfectley acceptable in casual speech contexts.

As the famous quote goes: "To be or not to be, that is the question." This line from Shakespeare has been analyized countless times. The original Early Modern English should be preserved excatly as written.`,
  ],
  expectedIssues: [
    // Actual errors (outside quotes)
    { type: 'spelling', originalText: 'experiance', expectedFix: 'experience', description: 'Misspelled' },
    { type: 'spelling', originalText: 'coloquial', expectedFix: 'colloquial', description: 'Misspelled' },
    { type: 'spelling', originalText: 'perfectley', expectedFix: 'perfectly', description: 'Misspelled' },
    { type: 'spelling', originalText: 'analyized', expectedFix: 'analyzed', description: 'Misspelled' },
    { type: 'spelling', originalText: 'excatly', expectedFix: 'exactly', description: 'Misspelled' },
    // Note: Content INSIDE quotes ("I ain't never seen nothing", "gonna", "wanna") should NOT be flagged
  ],
};

// ---------------------------------------------------------------------------
// Scenario 19: Grammarly Issue - Creative Voice and Style
// Based on complaints about creative content flagging
// ---------------------------------------------------------------------------

export const scenario19_creativeVoice: TestScenario = {
  id: 'creative-voice',
  title: 'Grammarly Issue: Creative Voice',
  description: 'Creative writing with intentional stylistic choices that grammar checkers often flag.',
  typingSpeed: 'slow',
  paragraphs: [
    `Fragments. Everywhere. The city slept uneasy that night.

She walked. Slowly. Deliberately. Each step a statement. Each breath a decision. The rain didnt care about her drama. It fell anyway.

And then. Nothing.

"Why?" she whispered to no one in particular. Or maybe to everyone. Or maybe just to the ghosts that followed her everywhere she went these days. These long, terrible, wonderfull days.

The coffee was cold. So was his heart. She laughed at her own melodrama. Such a cliche, she thought. But cliches exist because they're true. Atleast thats what she told herself.

Morning came eventually. It always does. Relentless and unforgiving and absolutley certain of itself. Unlike her. Unlike anything she'd ever known.`,
  ],
  expectedIssues: [
    // Actual errors
    { type: 'punctuation', originalText: 'didnt', expectedFix: "didn't", description: 'Missing apostrophe' },
    { type: 'spelling', originalText: 'wonderfull', expectedFix: 'wonderful', description: 'Misspelled' },
    { type: 'spelling', originalText: 'cliche', expectedFix: 'cliché', description: 'Missing accent (or acceptable without)' },
    { type: 'spelling', originalText: 'Atleast', expectedFix: 'At least', description: 'Should be two words' },
    { type: 'punctuation', originalText: 'thats', expectedFix: "that's", description: 'Missing apostrophe' },
    { type: 'spelling', originalText: 'absolutley', expectedFix: 'absolutely', description: 'Misspelled' },
    // Note: Intentional fragments ("Fragments. Everywhere.") and stylistic repetition
    // should NOT be flagged - they're creative choices
  ],
};

// ---------------------------------------------------------------------------
// Scenario 20: Grammarly Issue - Hedging Language
// Based on research about flagging "sort of", "just", "simply"
// ---------------------------------------------------------------------------

export const scenario20_hedgingLanguage: TestScenario = {
  id: 'hedging-language',
  title: 'Grammarly Issue: Hedging Language',
  description: 'Academic text where hedging is appropriate but often flagged.',
  typingSpeed: 'normal',
  paragraphs: [
    `Preliminary Findings and Tentative Conclusions

The data seems to suggest a correlation between the variables, though we cannot definitively establish causation. It appears that participants may have been influenced by external factors not captured in our survey.

Our results are somewhat consistent with previous studies, although there are some discrepencies worth noting. We might interpret this as evidence for the proposed hypothesis, but further research is perhaps needed to confirm these findings.

The limitations of this study should be acknowledged. The sample size was relativley small, and the findings may not generalize to other populations. It is possible that self-selection bias affected our results.

In conclusion, we tentatively propose that the intervention could potentially have benificial effects. However, these claims should be interpreted with caution. Simply put, more research is needed. This is just a preliminary analysis, and we sort of expected these mixed results given the complexity of the phenonemon under investigation.`,
  ],
  expectedIssues: [
    // Actual errors
    { type: 'spelling', originalText: 'discrepencies', expectedFix: 'discrepancies', description: 'Misspelled' },
    { type: 'spelling', originalText: 'relativley', expectedFix: 'relatively', description: 'Misspelled' },
    { type: 'spelling', originalText: 'benificial', expectedFix: 'beneficial', description: 'Misspelled' },
    { type: 'spelling', originalText: 'phenonemon', expectedFix: 'phenomenon', description: 'Misspelled' },
    // Note: Hedging words ("seems to", "appears that", "may have", "might", "perhaps",
    // "somewhat", "tentatively", "could potentially", "simply", "just", "sort of")
    // are APPROPRIATE in academic writing and should NOT be flagged
  ],
};

// ---------------------------------------------------------------------------
// Scenario 21: Grammarly Issue - Article Usage (a/an/the)
// Based on research about article over-flagging
// ---------------------------------------------------------------------------

export const scenario21_articleUsage: TestScenario = {
  id: 'article-usage',
  title: 'Grammarly Issue: Article Usage',
  description: 'Text with tricky article usage that grammar checkers often mishandle.',
  typingSpeed: 'normal',
  paragraphs: [
    `The Complexities of English Articles

English has three articles: a, an, and the. The definite article "the" refers to specific nouns, while a indefinite article refers to non-specific nouns.

An hour passed. A historic moment occurred. This illustrates how article choice depends on pronounciation, not spelling. An MBA is valuable because we say "em-bee-ay," but a Master's degree uses "a" because "Master's" starts with a consonant sound.

The research suggests that many learners struggle with article usage. Studies show a 60% error rate among non-native speakers. However, even native speakers ocassionally make mistakes.

In the following sentence, article usage is debatable: "She is a/the president of the company." Both can be correct depending on context. If there is only one president, "the" is apropriate. If emphasizing her role generally, "a" works fine.

Zero article usage also exists. We say "I love music" not "I love the music" when speaking generally. This is an area where grammar checkers often struggle to provide accurate recomendations.`,
  ],
  expectedIssues: [
    // Actual errors
    { type: 'grammar', originalText: 'a indefinite', expectedFix: 'an indefinite', description: 'Article: a → an before vowel' },
    { type: 'spelling', originalText: 'pronounciation', expectedFix: 'pronunciation', description: 'Misspelled' },
    { type: 'spelling', originalText: 'ocassionally', expectedFix: 'occasionally', description: 'Misspelled' },
    { type: 'spelling', originalText: 'apropriate', expectedFix: 'appropriate', description: 'Misspelled' },
    { type: 'spelling', originalText: 'recomendations', expectedFix: 'recommendations', description: 'Misspelled' },
    // Note: The article choices in example sentences (a historic, an hour, an MBA)
    // are ALL correct and should NOT be flagged
  ],
};

// ---------------------------------------------------------------------------
// Scenario 22: British vs American English
// Common source of false positives
// ---------------------------------------------------------------------------

export const scenario22_britishAmerican: TestScenario = {
  id: 'british-american',
  title: 'British vs American English',
  description: 'Text mixing British and American spellings - tests dialect awareness.',
  typingSpeed: 'normal',
  paragraphs: [
    `Global Communications Report

Our organisation has analysed the colour preferences of consumers across different markets. The behaviour patterns show interesting regional variances.

In the United States, customers favour the color gray, whilst in the UK, grey is preffered. These differences extend to other areas: Americans write "theater" while the British write "theatre."

The defence department's programme has been recognised for its rigourous standards. However, the aluminum industry prefers the American spelling to the British "aluminium."

Our HR team must learn to recognise and honour both conventions when preparing materials. Whether you use "apologise" or "apologize," consistancy within a document is key.

The licence for the software centres on user agreements. Travelers and travellers alike must acknowlede these terms before proceeding with enrollment in our enrollment program.`,
  ],
  expectedIssues: [
    // Actual errors (regardless of dialect)
    { type: 'spelling', originalText: 'preffered', expectedFix: 'preferred', description: 'Misspelled' },
    { type: 'spelling', originalText: 'rigourous', expectedFix: 'rigorous', description: 'Misspelled (not a British variant)' },
    { type: 'spelling', originalText: 'consistancy', expectedFix: 'consistency', description: 'Misspelled' },
    { type: 'spelling', originalText: 'acknowlede', expectedFix: 'acknowledge', description: 'Misspelled' },
    // Note: Valid British spellings (organisation, analysed, colour, behaviour, favour, whilst,
    // grey, theatre, defence, programme, recognised, honour, apologise, licence, centres)
    // should NOT be flagged - they are correct in British English
  ],
};

// ---------------------------------------------------------------------------
// Scenario 23: Social Media / Informal Digital Writing
// Testing appropriate handling of internet conventions
// ---------------------------------------------------------------------------

export const scenario23_socialMedia: TestScenario = {
  id: 'social-media',
  title: 'Social Media Writing',
  description: 'Informal digital communication with internet conventions.',
  typingSpeed: 'fast',
  paragraphs: [
    `Product Launch Thread

OMG you guys!!! Our new product just droped and im SO excited to share it with everyone here. This has been in developement for like 2 years and I literaly cannot beleive its finally happening!!!

Ok so heres the deal: we listened to all your feedback (tysm btw!) and made some MAJOR improvments. The UI is completley redesigned, the performance is way better, and we added all those features yall have been asking for.

Some quick FAQs:
- Yes its compatable with the old version
- No you dont need to create a new account
- Pricing stays the same (your welcome lol)

NGL this launch has been stressfull but seeing everyones reaction makes it all worth it. Were already working on the next update based on your sugestions!

Drop a comment if you have any questons. Our team is here 24/7 to help. Cant wait to hear what you think!

TLDR: New product is out, its awsome, go check it out!`,
  ],
  expectedIssues: [
    { type: 'spelling', originalText: 'droped', expectedFix: 'dropped', description: 'Misspelled' },
    { type: 'punctuation', originalText: 'im', expectedFix: "I'm", description: 'Missing apostrophe and capitalization' },
    { type: 'spelling', originalText: 'developement', expectedFix: 'development', description: 'Misspelled' },
    { type: 'spelling', originalText: 'literaly', expectedFix: 'literally', description: 'Misspelled' },
    { type: 'spelling', originalText: 'beleive', expectedFix: 'believe', description: 'Misspelled' },
    { type: 'punctuation', originalText: 'its finally', expectedFix: "it's finally", description: 'Missing apostrophe' },
    { type: 'punctuation', originalText: 'heres', expectedFix: "here's", description: 'Missing apostrophe' },
    { type: 'spelling', originalText: 'improvments', expectedFix: 'improvements', description: 'Misspelled' },
    { type: 'spelling', originalText: 'completley', expectedFix: 'completely', description: 'Misspelled' },
    { type: 'spelling', originalText: 'compatable', expectedFix: 'compatible', description: 'Misspelled' },
    { type: 'punctuation', originalText: 'dont', expectedFix: "don't", description: 'Missing apostrophe' },
    { type: 'grammar', originalText: 'your welcome', expectedFix: "you're welcome", description: 'Wrong word' },
    { type: 'spelling', originalText: 'stressfull', expectedFix: 'stressful', description: 'Misspelled' },
    { type: 'punctuation', originalText: 'everyones', expectedFix: "everyone's", description: 'Missing apostrophe' },
    { type: 'punctuation', originalText: 'Were', expectedFix: "We're", description: 'Missing apostrophe' },
    { type: 'spelling', originalText: 'sugestions', expectedFix: 'suggestions', description: 'Misspelled' },
    { type: 'spelling', originalText: 'questons', expectedFix: 'questions', description: 'Misspelled' },
    { type: 'punctuation', originalText: 'Cant', expectedFix: "Can't", description: 'Missing apostrophe' },
    { type: 'punctuation', originalText: 'its awsome', expectedFix: "it's awesome", description: 'Missing apostrophe + misspelling' },
    { type: 'spelling', originalText: 'awsome', expectedFix: 'awesome', description: 'Misspelled' },
    // Note: Internet abbreviations (OMG, tysm, btw, yall, NGL, lol, TLDR) may or may not be flagged
    // depending on formality settings - they're acceptable in social media context
  ],
};

// ---------------------------------------------------------------------------
// Scenario 24: Non-Native English Patterns
// Based on research showing higher false positive rates for non-native speakers
// ---------------------------------------------------------------------------

export const scenario24_nonNativePatterns: TestScenario = {
  id: 'non-native-patterns',
  title: 'Non-Native English Patterns',
  description: 'Writing patterns common among non-native speakers that may be flagged incorrectly.',
  typingSpeed: 'normal',
  paragraphs: [
    `Business Proposal from International Partner

Dear Esteemed Partners,

We are writing to express our interest in colaborating with your distinguished company. Our organisation has been operating in this industry since many years and we have developped strong expertise.

We would like to kindly request a meeting to discuss the potencial partnership. Please be informed that we are very much interested in your products. We hope you will consider our proposal favourably.

Attached herewith you will find the relevent documents for your perusal. We remain at your disposal for any clarifications you may require. Please do not hesitate to contact us.

We are looking forward to hearing from you at the earliest. Thanking you in advance for your valuable time and consideration.

With best regards,
Ahmed Hassan
Managing Director`,
  ],
  expectedIssues: [
    // Clear spelling errors
    { type: 'spelling', originalText: 'colaborating', expectedFix: 'collaborating', description: 'Misspelled' },
    { type: 'spelling', originalText: 'developped', expectedFix: 'developed', description: 'Misspelled' },
    { type: 'spelling', originalText: 'potencial', expectedFix: 'potential', description: 'Misspelled' },
    { type: 'spelling', originalText: 'relevent', expectedFix: 'relevant', description: 'Misspelled' },
    // Note: Phrases like "since many years" (instead of "for many years"),
    // "very much interested", "attached herewith", "at your disposal",
    // "at the earliest", "Thanking you" are non-standard but widely used
    // in international business English - handling varies by context
  ],
};

// ---------------------------------------------------------------------------
// Export all scenarios
// ---------------------------------------------------------------------------

export const ALL_SCENARIOS: TestScenario[] = [
  scenario1_blogArticle,
  scenario2_businessEmail,
  scenario3_academicEssay,
  scenario4_creativeWriting,
  scenario5_quickNotes,
  scenario6_technicalDoc,
  scenario7_longPaste,
  scenario8_shortText,
  scenario9_legalDocument,
  scenario10_medicalWriting,
  scenario11_incrementalEdit,
  scenario12_mixedContent,
  scenario13_codeDocumentation,
  scenario14_streamOfConsciousness,
  scenario15_perfectText,
  // Grammarly-specific issue scenarios
  scenario16_academicJargon,
  scenario17_optionalCommas,
  scenario18_quotationsDialogue,
  scenario19_creativeVoice,
  scenario20_hedgingLanguage,
  scenario21_articleUsage,
  scenario22_britishAmerican,
  scenario23_socialMedia,
  scenario24_nonNativePatterns,
];

export function getScenarioById(id: string): TestScenario | undefined {
  return ALL_SCENARIOS.find(s => s.id === id);
}
