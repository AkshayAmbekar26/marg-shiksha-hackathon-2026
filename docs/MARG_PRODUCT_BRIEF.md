# MARG Product Brief

**MARG — Misconception Analysis and Remediation Guide**  
**Hackathon:** Sahai for Shiksha Hackathon 2026  
**Primary track:** Track 2, School Education  
**Primary problem statement:** 2.4 Learning Gaps and Timely Feedback  
**Secondary touchpoints:** 2.5 Teacher Professional Development, 2.6 School Decision-Making and Early Intervention

This document is a complete reference for preparing the Phase 1 presentation. It captures the product vision, user flows, prototype behavior, AI approach, demo examples, and implementation logic behind MARG.

---

## 1. Executive Summary

MARG helps teachers know **who needs help, why they need help, and what to do next**.

In large and mixed-ability classrooms, teachers often conduct checks, look at notebooks, and sense that some students are struggling. But it is difficult to quickly diagnose whether students are struggling because of a misconception, missed prerequisite exposure, vocabulary barrier, sequencing issue, attendance gap, language barrier, or lack of practice. It is even harder to convert that diagnosis into a practical classroom action.

MARG closes this loop:

1. The teacher records what was taught.
2. AI maps it to the textbook lesson and learning goals.
3. AI generates editable short checks across learning dimensions.
4. Students answer on paper, notebooks, blackboard, or app.
5. Teacher scans responses.
6. AI identifies uncertain answers for teacher review.
7. AI creates meaningful learning groups based on answer patterns and prior signals.
8. Teacher plans group-wise remediation.
9. MARG supports rechecking and shows whether learning improved.
10. Student and headmaster modules extend the same loop for home support and school-level decision-making.

The Phase 1 prototype is a clickable website that simulates a mobile app inside a browser, because judges will likely evaluate on laptops. The prototype is hardcoded but designed to feel like a realistic public-school workflow.

---

## 2. Product Positioning

### Product Name

**MARG**  
**Full form:** Misconception Analysis and Remediation Guide

### Core Tagline

**Know who needs help, why, and what to do next.**

### Role-Specific Taglines

**Teacher module:** Know who needs help, why, and what to do next.  
**Student module:** No extra noise. Just the help you need today.  
**Headmaster module:** Spot learning risks early. Support teachers better.

### What MARG Is

MARG is an AI-assisted teaching support system for low-resource, multilingual classrooms. It helps teachers turn everyday teaching and student work into actionable diagnosis and remediation.

### What MARG Is Not

MARG is not a teacher replacement, automated grading system, or generic edtech content app. It is a teacher-in-the-loop classroom workflow tool. AI suggests, organizes, flags, and explains; the teacher approves, edits, decides, and acts.

---

## 3. Hackathon Fit

### Primary Problem: 2.4 Learning Gaps and Timely Feedback

Teachers often lack practical ways to diagnose student-level learning gaps and provide timely, actionable feedback in large and mixed-ability classrooms. MARG directly addresses this by creating a classroom loop from teaching capture to assessment, scan, diagnosis, remediation, and recheck.

### Secondary Touchpoint: 2.5 Teacher Professional Development

MARG gives contextual teaching support. Instead of generic teacher training, it recommends specific next teaching moves based on the teacher's own class, subject, lesson, and student answer patterns.

### Secondary Touchpoint: 2.6 School Decision-Making and Early Intervention

The headmaster module aggregates classroom signals into school-level insights: which classes need support, which learning dimensions are under-assessed, whether homework completion is dropping, and where early intervention is needed.

---

## 4. Evidence Anchors for Slides

Use this section when creating the "problem statement and supporting evidence" slide. These are not meant to overload the deck; they are anchors the slide-maker can cite or paraphrase.

### Learning Outcomes and Foundational Gaps

**ASER 2024** is a useful national evidence source for learning outcome challenges in rural India. It tracks children's schooling and basic reading/arithmetic outcomes and can be cited to show that foundational learning remains a major public-education concern, even where enrolment is high.  
Source: [ASER Centre, Annual Status of Education Report 2024](https://asercentre.org/aser-2024/)

### Competency-Based and Formative Assessment Direction

The **National Curriculum Framework for School Education 2023** emphasizes competency-oriented, formative, and varied assessment practices. This supports MARG's approach of moving beyond marks toward evidence of understanding, reasoning, explanation, group work, and teacher-guided improvement.  
Source: [Ministry of Education, NCF School Education 2023 PDF](https://www.education.gov.in/sites/upload_files/mhrd/files/ncf_2023.pdf)

### Foundational Literacy and Numeracy Mission

**NIPUN Bharat** frames foundational literacy and numeracy as a national priority. MARG's Class 5 demo extends this logic into everyday classroom diagnosis and remediation, especially where earlier gaps continue into upper primary.  
Source: [Ministry of Education, NIPUN Bharat Guidelines PDF](https://www.education.gov.in/sites/upload_files/mhrd/files/nipun_bharat_eng1.pdf)

### Digital Public Infrastructure for School Education

**DIKSHA** is the national digital platform for school education under NCERT and the Ministry of Education. MARG can integrate with DIKSHA by assigning relevant teacher-approved resources to students after diagnosis.  
Source: [DIKSHA official about page](https://diksha.gov.in/about/)

### Student Identity and Longitudinal Records

The student module uses the idea of **APAAR ID** as the learner login and longitudinal academic identifier. In a real implementation, this must be handled carefully with consent, privacy, and appropriate data governance.  
Source: [APAAR FAQ PDF](https://www.bopter.gov.in/assets/web/doc/faq/FAQs_on_APAAR_ID.pdf)

---

## 5. Target Users

### 1. Teacher

The teacher is the main user.

In the demo, the teacher is **Sunita Patil**, teaching **5th standard** at **Z P School Bhor**. She logs in using a Maharashtra-style **Shalarth ID**.

Teacher needs:

- Capture what was taught without heavy data entry.
- Generate quick learning checks.
- Print or dictate questions.
- Scan paper-based responses.
- Understand why students are struggling.
- Plan realistic remediation with limited time.
- Track student progress over time.

### 2. Student / Parent

Students receive focused learning actions assigned by the teacher. The student module uses **APAAR ID** login.

In the demo, the student is **Aditi Shinde**, Roll 02, Class 5.

Student needs:

- See only today's relevant learning actions.
- Get simple explanations, practice, audio support, and resources.
- Complete teacher-assigned tasks.
- Use parent companion mode when support at home is needed.

Parent needs:

- Understand what the child should practise today.
- Get simple guidance without needing subject expertise.
- Help the child complete a small, clear action.

### 3. Headmaster / Cluster-Level Person

The headmaster sees high-level trends and early warnings.

Headmaster needs:

- Know which classes or subjects need attention.
- See whether teachers are conducting balanced checks.
- Identify school-level learning risks early.
- Support teachers without micromanaging them.
- Use verified signals, not unsupported labels.

---

## 6. Demo Setting and Identifiers

The prototype uses realistic public-school details.

| Item | Demo Detail |
|---|---|
| School | Z P School Bhor |
| School type | Government / local body school |
| Location context | Maharashtra |
| Class | 5th standard |
| Teacher | Sunita Patil |
| Teacher ID | MH-TCH-18492 |
| Login type | Shalarth ID |
| Student demo | Aditi Shinde |
| Student ID | MH-STU-05-002 |
| Student login | APAAR ID |
| Mediums supported | English medium, Marathi medium, Hindi medium |
| Prototype | Clickable website simulating app screens |
| Hosting | Vercel |

### Medium and Language Nuance

The app supports three school-medium versions:

- English medium
- Marathi medium
- Hindi medium

This does not mean every subject becomes English, Marathi, or Hindi. For example, Marathi is still a Marathi language subject even in an English-medium school. Hindi is still a Hindi language subject. Mathematics, EVS, and other subjects change explanation language according to the school medium, but language-subject content remains in the target language.

This nuance is important because the product must understand both:

- the medium of instruction, and
- the actual subject language.

---

## 7. Subjects in 5th Standard Prototype

The prototype focuses on Maharashtra Class 5 subject structure.

Subjects include:

- Marathi / Sulabhbharati
- English
- Hindi
- Mathematics
- EVS Part 1: Science and Civic Awareness
- EVS Part 2: History and Geography

The teacher dashboard shows these subjects as clickable cards. Each subject has lesson-specific capture prompts, generated questions, learning groups, remediation plans, and recheck flows.

---

## 8. Overall Product Loop

MARG deliberately breaks the workflow into chunks so the teacher does not feel forced to complete everything at once.

### Chunk 1: Prepare

Goal: Record lesson, generate questions, and prepare student response method.

Teacher actions:

- Capture what was taught.
- Review AI lesson mapping.
- Generate or enter questions.
- Print answer sheets, read questions aloud, or send to student accounts.

Chunk ends when the learning check is ready.

### Chunk 2: Review

Goal: Scan student responses and create diagnosis.

Teacher actions:

- Scan notebooks or answer sheets.
- Review uncertain AI reads.
- Approve or edit unclear responses.
- Generate learning groups.

Chunk ends when learning groups are created.

### Chunk 3: Support

Goal: Plan support for each group.

Teacher actions:

- Inspect learning groups.
- Review critical insights.
- Select a group.
- Choose an AI-ranked action based on available time.
- Execute now or schedule for later.

Chunk ends when all groups have an action plan.

### Chunk 4: Recheck

Goal: Test whether remediation worked.

Teacher actions:

- Generate group-wise recheck questions.
- Edit or delete questions.
- Print group slips, read questions aloud, or send to student module.
- Scan recheck responses.
- View improvement and follow-up insights.

Chunk ends when the learning loop is completed.

---

## 9. Teacher Module

### 9.1 Login

The teacher logs in using a Shalarth-style ID and password.

The login page references:

- Ministry of Education
- Department of School Education & Literacy
- MARG branding

The interface supports English, Marathi, and Hindi medium versions.

### 9.2 Teacher Home

The teacher home is intentionally simple.

It shows:

- Teacher: Sunita Patil
- Teacher ID: MH-TCH-18492
- School: Z P School Bhor
- Class: 5th standard
- Prompt: "What did you teach today?"
- Subject cards
- Bottom navigation:
  - Home
  - Teaching diary
  - Private insights
  - Reminders

Each subject card shows progress status. For example:

- No work started
- Draft saved
- Responses ready
- Insights ready
- Support planned
- Completed with a tick mark

Later chunks are visually disabled until the earlier chunk is completed.

### 9.3 Lesson Capture

Teacher can capture the taught lesson in three ways:

1. **Voice note**
   - Teacher speaks in any supported language.
   - The app simulates audio recording and transcription.

2. **Blackboard photo**
   - Teacher captures the blackboard.
   - AI reads visible lesson content.

3. **Typed note**
   - Teacher types what was taught.
   - Prototype autofills realistic text when clicked.

Example Marathi capture:

The teacher says that the class read "आंब्याचे रोप", discussed words like "जोपासना" and "सावली", arranged story events, and wrote answers using evidence from the passage.

### 9.4 AI Lesson Mapping

After capture, AI maps the lesson to:

- Subject
- Textbook
- Lesson name
- Topic
- Skills or competencies covered
- Likely learning dimensions

The mapping is editable by the teacher.

Teacher can:

- Edit mapped lesson details.
- Choose correct lesson from a dropdown.
- Correct topic tags.
- Approve the mapping before it enters the teaching ledger.

This keeps the teacher in control and prevents AI assumptions from silently becoming records.

### 9.5 Question Generation

AI generates a short 5-minute learning check.

The teacher can:

- Generate questions.
- Edit questions.
- Delete questions.
- Add own questions.
- Tag each question with a learning dimension.

Question design is domain-aware. The app tries to cover different learning dimensions such as:

- Recall
- Vocabulary or concept meaning
- Sequencing or process understanding
- Reasoning
- Application
- Explanation using evidence
- Extension or creation

The exact dimensions vary by subject. For language subjects, vocabulary, comprehension, sequence, inference, and expression matter. For mathematics, conceptual representation, procedure, comparison, reasoning, and application matter.

### 9.6 Preparing Student Responses

After questions are approved, teacher chooses how students will answer:

1. **Print answer sheets**
   - Shows a realistic PDF-like preview.
   - Includes all approved questions.
   - Leaves enough blank space after each question.
   - Shows multiple pages where needed.

2. **Read / write questions for class**
   - Shows a clean list of questions.
   - Teacher can dictate questions or write them on the blackboard.

3. **Send to student accounts**
   - Sends the learning check or practice action to student module.

Preparation ends here. The app explicitly tells the teacher that scanning happens later after students have answered.

### 9.7 Teaching Diary

The Teaching Diary shows a June calendar.

It includes entries from 1 June until the date the website is accessed. Each date can be clicked to view what was taught, subject, lesson, and saved records.

Purpose:

- Gives teachers a daily ledger.
- Reduces repeated reporting burden.
- Helps teachers find previous lessons quickly.

### 9.8 Scanning Student Responses

The review chunk starts after students answer.

Teacher scans:

- Notebooks
- Printed answer sheets
- Structured response sheets

AI maps each answer to:

- Student ID
- Roll number
- Question
- Lesson
- Subject
- Date

This creates a longitudinal answer record.

### 9.9 Human Review of Uncertain Answers

AI does not guess when handwriting or meaning is unclear.

The "Review uncertain answers" page shows:

- Number of responses extracted
- Number needing review
- Learner roll number and name
- Student ID
- Question
- Extracted answer
- Confidence percentage
- Approve button
- Edit button
- Hidden learner list expandable on demand

Teacher can approve or edit uncertain answers.

This is an important Responsible AI moment: MARG asks instead of guessing.

### 9.10 Learning Groups

Once responses are mapped, MARG creates learning groups. The prototype shows a short group-creation animation the first time groups are generated.

The learning group page is a key part of the product.

It shows:

- Lesson context
- Number of mapped responses
- Number of groups created
- Priority-sorted groups
- Which groups still need action
- Which groups are already planned
- Bright learners who can help classmates

The groups use simple teacher-friendly language. The app avoids forcing Bloom's taxonomy terms into the interface. The teacher sees plain explanations of what students can do and what is blocking them.

Each group card explains:

- Current learning level
- Why MARG made this group
- First teacher move
- Learners in the group
- Action status

### 9.11 Critical Insights

Critical insights are collapsed by default and styled like a distinct pop-up card so they do not distract from the main group list.

Examples:

1. **Prerequisite exposure gap**
   - Some learners were absent when a prerequisite was taught.
   - Example: Aditi and others missed an earlier sequence-card practice.

2. **Repeated answer pattern**
   - Some learners repeatedly get similar question types wrong.
   - Example: A learner copies facts but does not explain meaning or reason.

The app presents these as "signals to check", not fixed labels. Teacher can choose to deal with flagged students individually.

### 9.12 Action Planning

When the teacher selects a group, MARG shows AI-ranked action options based on the available time.

Time options:

- 10 minutes
- 15 minutes
- 30 minutes

Actions vary by group and subject. Examples:

- Quick reteach with a different explanation
- Small-group activity
- Peer helper mapping
- DIKSHA resource assignment
- Parent companion task
- Short teacher-led demonstration
- Concrete material activity
- Practice slip
- Oral explanation activity
- Homework support

The top-ranked option is clearly marked as the most relevant for that group.

### 9.13 Action Plan Page

After choosing an action, the teacher sees a clean action plan page.

It explains:

- What the teacher should do
- Why this action fits the group
- Materials needed
- Step-by-step classroom flow
- Learners included
- Optional resource to send, where relevant
- Peer helper mapping, where relevant

For relevant actions, the page may show:

- Embedded video/resource placeholder
- DIKSHA resource
- Send to student module button
- Parent companion support

Teacher can:

- Execute now
- Schedule for later

Scheduling offers:

- Tomorrow
- Choose date and time

Once executed or scheduled, the group is marked as action planned. The app returns to the learning group page, collapses the completed group, expands the next priority group, and nudges the teacher to continue.

When all support actions are planned, the teacher returns to the subject workspace.

### 9.14 Reminders

The bottom navigation includes Reminders.

Reminders show scheduled remediation plans. For example:

- Sequence-card catch-up tomorrow
- Fraction strip activity later in the week
- Parent companion follow-up
- 1:1 support for Aditi

This helps scheduled actions not get lost.

### 9.15 Recheck / Retest Chunk

After support actions, teacher can run a group-wise recheck.

The recheck is personalized by group. For example:

- Vocabulary group gets word-meaning questions.
- Sequence group gets event-order questions.
- Inference group gets evidence-based why questions.
- Mathematics denominator misconception group gets fraction comparison tasks.

Teacher can:

- Generate recheck questions.
- Edit questions.
- Delete questions.
- Add own questions.
- Print group slips.
- Read questions aloud.
- Send to student module.

Print group slips show a PDF-like preview, similar to the main answer sheet.

Read aloud shows a clean question list.

After students answer, teacher scans recheck responses. MARG compares each group's new answers with the original misconception or gap.

Insights are shown on a separate page, not on the preparation page.

Example recheck result:

- 4 groups
- 31 improved
- 8 need follow-up

After the loop is over, the teacher returns to Home. The subject card shows a tick mark-style completed state.

### 9.16 Private Insights

Private Insights are accessed securely with a PIN.

This module gives teacher-only learner insights. It is not a public dashboard and is not meant for labelling students.

The prototype focuses on one demo student: **Aditi Shinde**.

The Aditi profile includes:

- AI quick summary
- Last few checks
- Visual progress graph
- Longitudinal analysis
- Attendance pattern insights
- Strengths
- What she should work on
- What may help
- Plan 1:1 support
- Add reminder

The profile is intentionally not text-heavy. It summarizes the most useful signals.

Example Aditi insight:

Aditi usually understands the main idea and attempts every question. Today’s sequencing gap may be linked to a missed practice session on 8 July, not a stable misconception. Give a short catch-up and recheck.

---

## 10. Student Module

### 10.1 Login

Students log in using APAAR ID.

Demo student:

- Name: Aditi Shinde
- Roll: 02
- Class: 5th standard
- Student ID: MH-STU-05-002
- Login identifier: APAAR ID

### 10.2 Student Home

The student sees "Learning actions for today."

The student module is intentionally focused. It does not show every assessment, every score, or overwhelming analytics. It shows what the learner needs today.

Example actions:

- Teacher-assigned Math misconception activity
- DIKSHA visual recap
- Personalized homework
- Parent companion task
- Audio explanation
- Practice question

### 10.3 Connected Demo Scenario

The student module connects to the teacher flow.

If the teacher identifies Aditi in a group that struggles with fraction representation, Aditi sees:

- A short explanation
- A visual or audio resource
- A DIKSHA-linked practice resource
- A small homework task
- Optional parent companion support

This shows that MARG is not only a teacher dashboard. It can carry the teacher's diagnosis into student-facing support.

### 10.4 Parent Companion Mode

Parent companion mode gives simple guidance to the parent.

It avoids educational jargon. It may say:

- Ask your child to explain the picture.
- Let them compare two examples.
- Do not give the answer first.
- Listen for whether they can explain why.

This is useful for students who need support at home but whose parents may not have subject expertise.

---

## 11. Headmaster Module

### 11.1 Purpose

The headmaster module helps school leaders spot learning risks early and support teachers better.

It is not designed for surveillance or blame. It is a decision-support view.

### 11.2 Dashboard

The headmaster dashboard can show:

- School-level learning pulse
- Class-wise risk
- Subject-wise trends
- Assessment completion
- Homework participation
- Teacher action progress
- Early warning signals

### 11.3 Assessment Balance

One important headmaster insight is whether tests are only assessing certain dimensions.

For example:

- Too many recall questions
- Not enough reasoning questions
- Low application practice
- Few explanation-based questions

This allows the headmaster to coach teachers toward more balanced assessment without manually checking every question paper.

### 11.4 Early Intervention Signals

MARG may flag patterns like:

- Students repeatedly missing homework
- Learners absent during prerequisite lessons
- Groups struggling with similar concepts across checks
- Reduced participation in a subject
- Drop in recheck improvement

These are presented as signals for human follow-up.

The app should not make unsupported claims such as "parents do not value education" or "child is from a disadvantaged background therefore..." Instead, it can surface observable patterns:

- Attendance dip
- Missed prerequisite lesson
- Low homework return rate
- No electricity-reliant digital task completion
- Medical absence note, if available
- Paper completion but no app completion

The headmaster can then investigate with empathy and context.

---

## 12. Demo Scenario 1: Marathi Language

### Lesson

**Subject:** Marathi / Sulabhbharati  
**Lesson:** आंब्याचे रोप  
**Class:** 5th standard  
**Main skill:** Reading comprehension

### Learning Check

The generated questions cover:

- Literal understanding
- Word meaning
- Event sequence
- Inference
- Written expression

Example questions:

- Who planted the mango sapling?
- What does "जोपासना" mean in this passage?
- Put the story events in the correct order.
- Why did Anaya carry water before going to school?
- Write a different ending in two sentences.

### Diagnosis Groups

MARG creates five groups:

1. **Needs proof from the story**
   - Count: 11
   - They can say what Anaya did, but not why she did it.
   - Evidence: Several students answered using a fact but did not connect it to passage evidence.
   - First teacher move: Ask students to underline the sentence that proves their answer and say, "I think this because..."

2. **Word meaning is blocking reading**
   - Count: 7
   - They can read the sentence, but words like "जोपासना" and "सावली" stop them from understanding it.
   - First teacher move: Use picture-word cards and one oral sentence for each word.

3. **Events are in the wrong order**
   - Count: 9
   - They remember the plant-care events but mix up what happened first and next.
   - First teacher move: Give four event cards and ask pairs to arrange, explain, and retell.

4. **Ready for solo practice**
   - Count: 11
   - They understood the passage and need a short extension task.
   - First teacher move: Ask them to write a two-sentence alternate ending using one story clue.

5. **Classroom helpers**
   - Count: 4
   - They can explain their answer with a story clue and help classmates think aloud.
   - First teacher move: Assign each helper to a small group.

### Critical Insight

Example signal:

Aditi and a few others were absent when sequence-card practice was done earlier. Their current error may be an exposure gap rather than a deeper reading problem.

---

## 13. Demo Scenario 2: Mathematics

### Lesson

**Subject:** Mathematics  
**Topic:** Unit fractions  
**Class:** 5th standard  
**Main skill:** Understanding fraction size and denominator meaning

### Key Misconception

Some students think a larger denominator means a larger fraction. For example, they may think **1/8 is larger than 1/4** because 8 is larger than 4.

### Why This Matters

This is a common conceptual misconception. If not addressed early, it affects later understanding of:

- Comparing fractions
- Equivalent fractions
- Decimals
- Number lines
- Measurement

### Learning Check Examples

The generated questions should be mathematics-specific, not copied from language scenarios.

Example questions:

- Shade 1/4 of a rectangle.
- Shade 1/8 of the same-size rectangle.
- Which is larger: 1/4 or 1/8? Explain using the shaded parts.
- Place 1/4 and 1/8 on a number line from 0 to 1.
- Rani says 1/8 is bigger because 8 is bigger than 4. Is she correct? Why?

### Diagnosis Groups

1. **Catch-up first**
   - Count: 4
   - These learners missed the fraction introduction or need a quick concrete recap.
   - Action: Use folded paper or fraction strips before comparing symbols.

2. **Denominator misconception**
   - Count: 8
   - Learners choose 1/8 over 1/4 because 8 is bigger than 4.
   - Action: Compare equal wholes using fraction strips. Make the "same whole" condition visible.

3. **Picture-to-symbol bridge**
   - Count: 6
   - Learners can shade parts but struggle to connect the picture to the written fraction.
   - Action: Match shaded pictures to symbols and say "one part out of four equal parts."

4. **Ready to extend**
   - Count: 24
   - Learners can compare unit fractions and are ready for number-line extension.
   - Action: Place fractions on a number line and explain distance from zero.

### Mathematics Action Variety

MARG should demonstrate different remediation types:

- Concrete manipulatives
- Visual comparison
- Peer teaching
- DIKSHA video recap
- Teacher mini-lesson
- Parent companion task
- Number-line practice
- Error discussion
- Group slips
- Oral reasoning

This variety shows that MARG does not recommend the same action for every group.

---

## 14. Aditi Longitudinal Profile

Aditi is the primary demo student for the student profile.

### Student Details

| Field | Detail |
|---|---|
| Name | Aditi Shinde |
| Roll | 02 |
| Class | 5th standard |
| Student ID | MH-STU-05-002 |
| Login | APAAR ID |

### AI Quick Summary

Aditi usually understands the main idea and attempts every question. Her current difficulty appears narrow and recent. She missed a sequence practice session, so the app recommends a short catch-up before treating it as a stable misconception.

### Last Few Checks

| Date | Subject | Skill | Result | Signal |
|---|---|---|---|---|
| 13 Jul | Marathi | Sequence | 3/5 | Facts remembered, order mixed |
| 4 Jul | EVS | Cause-effect | 4/5 | Good explanation |
| 27 Jun | Marathi | Short passage | 4/5 | Main idea understood |

### Longitudinal Analysis

The profile shows this as a recent narrow dip, not broad decline. Aditi's reading comprehension is mostly steady, but event ordering needs a quick bridge.

### Attendance Pattern

Aditi's attendance is about 91%. She was absent on the day sequence-card practice was done. This may explain the current error.

### Strengths

- Attempts every question
- Understands main idea
- Can recall story facts
- Performs well in cause-effect tasks

### Needs Support

- Ordering events
- Using sequence clues
- Explaining steps in order

### Recommended 1:1 Support

Give four illustrated event cards:

1. Plant the sapling.
2. Water the sapling.
3. Give shade / care.
4. Observe growth.

Ask Aditi to arrange them and retell the story orally.

---

## 15. Why AI Is Necessary

Without AI, the teacher can still teach and assess, but the diagnosis loop becomes slow and incomplete.

AI is necessary because MARG needs to:

- Convert voice, typed notes, and blackboard photos into lesson records.
- Map informal teacher input to textbook lessons and competencies.
- Generate balanced questions quickly.
- Read scanned notebooks and answer sheets.
- Match every answer to student, question, lesson, and date.
- Detect uncertain handwriting and ask for review.
- Identify patterns across many students.
- Separate different causes of wrong answers.
- Use historical and attendance data to suggest likely reasons.
- Recommend realistic group-wise actions.
- Generate personalized student support.
- Help school leaders see trends without manually collecting reports.

The most important AI contribution is not "grading". It is turning messy classroom evidence into teacher-usable insight.

---

## 16. AI Methodology

### Inputs

MARG can use:

- Teacher voice notes
- Typed teacher notes
- Blackboard photos
- Textbook and curriculum data
- Teacher-approved lesson mappings
- Generated and teacher-created questions
- Scanned notebooks
- Printed answer sheets
- Student answer history
- Attendance data
- Homework completion data
- DIKSHA resources
- Medium and language preferences

### AI Components

1. **Speech-to-text**
   - Converts teacher voice notes into text.
   - Needs multilingual support for Indian languages.

2. **OCR / board reading**
   - Reads blackboard photos and scanned notebooks.
   - Must work with imperfect lighting and handwriting.

3. **Curriculum mapping**
   - Maps teacher input to class, subject, textbook lesson, topic, and learning goals.

4. **Question generation**
   - Generates short learning checks across relevant dimensions.
   - Teacher can edit, delete, or approve.

5. **Answer extraction**
   - Maps scanned answers to student, question, and response.

6. **Uncertainty detection**
   - Flags unclear handwriting or ambiguous answers for teacher review.

7. **Misconception and gap analysis**
   - Identifies answer patterns and likely learning barriers.

8. **Learning group creation**
   - Groups students by support need, not only by score.

9. **Recommendation engine**
   - Suggests time-aware classroom actions.
   - Can recommend teacher-led activity, peer support, DIKSHA resource, parent companion task, or individual support.

10. **Longitudinal analytics**
   - Detects repeated patterns across checks.
   - Combines answer history with attendance and exposure signals.

11. **Multilingual generation**
   - Produces student and teacher-facing content in the correct language and school medium.

### Practical Model Choices

For pilot readiness, MARG can combine open-source and cost-efficient components:

- OCR: PaddleOCR, Tesseract, or similar Indic-capable OCR pipeline.
- Speech: Whisper-style ASR or Indic language ASR models.
- Embeddings: multilingual sentence embeddings for lesson and answer similarity.
- LLM: cost-efficient multilingual LLM for mapping, generation, explanations, and remediation plans.
- Rules + lightweight ML: for confidence thresholds, attendance signals, and reporting logic.

The Phase 1 prototype demonstrates the workflow and expected behavior. A production pilot would replace hardcoded data with real integrations and evaluated models.

---

## 17. Evaluation Plan

MARG can be evaluated at multiple levels.

### Lesson Mapping

- Accuracy of mapped textbook lesson.
- Accuracy of topic and competency tags.
- Teacher correction rate.

### Question Quality

- Coverage across learning dimensions.
- Teacher edit rate.
- Alignment with grade and textbook.
- Language appropriateness.

### Scan and Answer Mapping

- OCR accuracy.
- Student-question mapping accuracy.
- Percentage of uncertain answers correctly flagged.
- Teacher review burden.

### Diagnosis Quality

- Agreement with expert teacher diagnosis.
- Precision of misconception grouping.
- Whether group explanations are understandable.
- Whether groups lead to useful action.

### Remediation Impact

- Improvement from original check to recheck.
- Reduction in repeated misconception.
- Number of students requiring follow-up.
- Teacher time saved.

### Equity and Language

- Performance across mediums.
- Performance for low-connectivity users.
- Accessibility of student explanations.
- Error rate across handwriting styles and languages.

---

## 18. Responsible AI and Human-in-the-Loop Design

MARG has several Responsible AI safeguards:

- Teacher approves lesson mapping.
- Teacher approves generated questions.
- Teacher reviews uncertain scans.
- AI does not silently guess low-confidence handwriting.
- Student groups are described by learning need, not fixed labels.
- Critical insights are framed as signals to check.
- Sensitive or socio-economic conclusions are not asserted without evidence.
- Private insights require PIN access.
- Headmaster view avoids unnecessary student-level exposure.
- Cluster-level views should be anonymized or aggregated.
- Data should be stored with role-based access and privacy controls.

The product augments teachers instead of replacing them.

---

## 19. Real-World Readiness

MARG is designed for public education contexts where internet, devices, time, and language support may be limited.

### Offline and Low Connectivity

MARG can support:

- Offline lesson capture
- Local draft saving
- Delayed sync
- Cached textbook mappings
- Cached DIKSHA resources
- Print-first workflows
- Read-aloud question mode
- Paper scanning after class

### Entry-Level Devices

The mobile-first design avoids heavy dashboards. It uses:

- Large touch targets
- Simple cards
- Short text
- Progressive disclosure
- Chunked workflows

### Paper-Compatible

MARG does not assume every student has a device.

Students can answer:

- On printed sheets
- In notebooks
- By questions dictated orally
- In the app when available

### Regional Language Support

MARG supports English, Marathi, and Hindi medium versions in the prototype. It respects subject-language nuance.

### DIKSHA Integration

MARG can recommend DIKSHA resources as part of support plans. DIKSHA resources can be assigned to student accounts or used by teachers in class.

---

## 20. High-Level Architecture

```mermaid
flowchart TD
    A["Teacher captures lesson: voice, board photo, typed note"] --> B["AI lesson mapper"]
    B --> C["Teacher edits and approves mapping"]
    C --> D["Question generator"]
    D --> E["Teacher edits, deletes, adds, approves questions"]
    E --> F["Print, read aloud, or send to student module"]
    F --> G["Student answers on paper, notebook, or app"]
    G --> H["Notebook / answer sheet scan"]
    H --> I["Answer extraction and confidence scoring"]
    I --> J["Teacher reviews uncertain answers"]
    J --> K["Learning gap and misconception analysis"]
    K --> L["Learning groups and critical insights"]
    L --> M["AI-ranked remediation planning"]
    M --> N["Execute now or schedule reminder"]
    N --> O["Group-wise recheck"]
    O --> P["Improvement insights"]
    P --> Q["Teacher, student, and headmaster dashboards"]
```

### System Components

- Mobile-first frontend
- Teacher module
- Student module
- Headmaster module
- Authentication service
- Curriculum and textbook store
- Assessment and response store
- Student longitudinal profile store
- OCR and ASR services
- LLM orchestration layer
- Recommendation engine
- DIKSHA integration
- Notification and reminder service
- Privacy and access-control layer

---

## 21. Implementation Plan

### Phase 1: Hackathon Prototype

Already represented in the clickable prototype:

- Role landing pages
- Teacher login
- Teacher dashboard
- Subject cards
- Lesson capture
- AI lesson mapping
- Editable question generation
- Printable answer sheet preview
- Notebook scan simulation
- Uncertain answer review
- Learning groups
- Critical insights
- Action planning
- Reminders
- Recheck loop
- Private learner profile
- Student module
- Headmaster module
- English, Marathi, and Hindi medium versions

### Phase 2: Pilot Build

Suggested milestones:

1. **Month 1-2: Curriculum and workflow foundation**
   - Select class, subjects, and district.
   - Build textbook lesson mapping database.
   - Implement teacher login and subject workflow.

2. **Month 3-4: AI capture and question generation**
   - Add speech-to-text and OCR pilots.
   - Implement teacher-approved mapping.
   - Generate editable learning checks.

3. **Month 5-6: Scanning and diagnosis**
   - Scan structured answer sheets.
   - Add uncertainty review.
   - Build first misconception grouping models.

4. **Month 7-8: Remediation and student module**
   - Add group-wise action recommendations.
   - Add DIKSHA resource linking.
   - Add student and parent companion tasks.

5. **Month 9-10: Headmaster dashboard**
   - Add class-level and school-level trend views.
   - Add assessment balance and early warning signals.

6. **Month 11-12: Pilot evaluation**
   - Test teacher adoption.
   - Measure diagnosis usefulness.
   - Measure recheck improvement.
   - Improve language and OCR reliability.

---

## 22. Risks and Mitigations

| Risk | Mitigation |
|---|---|
| OCR errors in handwriting | Confidence scoring and teacher review |
| AI maps wrong lesson | Teacher-editable mapping before saving |
| Generated questions are weak | Teacher edit/delete/add flow and evaluation rubric |
| Too much teacher burden | Chunked workflow and short actions |
| Internet unreliable | Offline-first, print, read-aloud, delayed sync |
| Students lack devices | Paper-first design |
| AI labels students unfairly | Learning need language, private insights, human review |
| Headmaster view becomes surveillance | Aggregated trends and support framing |
| Language mismatch | Medium-aware and subject-aware content |
| Recommendations too generic | Use subject, lesson, answer pattern, history, and time available |

---

## 23. Team Skills Needed

For a real pilot, the team would need:

- Product and UX design
- Frontend engineering
- Backend engineering
- AI / ML engineering
- OCR and speech pipeline expertise
- Education domain expert
- Teacher training and field implementation
- Data privacy and security support
- Evaluation and research support
- Partnerships with schools or district administration

---

## 24. Slide Deck Mapping

The hackathon presentation can follow this structure:

1. **Problem statement chosen and supporting evidence**
   - Track 2.4
   - Large classrooms, mixed ability, delayed feedback, paper-based evidence.

2. **Target users and context**
   - Teacher primary, student secondary, headmaster tertiary.
   - Maharashtra Class 5 public-school context.

3. **Solution overview and key user flows**
   - Prepare, Review, Support, Recheck.
   - Student and headmaster extensions.

4. **Why AI is necessary**
   - Lesson mapping, OCR, multilingual generation, grouping, longitudinal signals.

5. **AI methodology**
   - Inputs, models, data, teacher review, evaluation plan.

6. **System architecture**
   - Use the architecture diagram from this document.

7. **Real-world readiness**
   - Offline, low connectivity, entry-level devices, paper compatibility, DIKSHA, language support.

8. **Implementation plan**
   - 12-month pilot roadmap.

9. **Team composition**
   - Engineering, AI, design, education, field partnerships.

10. **Appendix**
   - Demo scenarios, sample questions, Aditi profile, Responsible AI details.

---

## 25. Best Demo Path

Recommended live demo order:

1. Show role landing page and MARG positioning.
2. Open Teacher module.
3. Login as Sunita Patil.
4. Select Marathi subject.
5. Record today's teaching.
6. Show AI lesson mapping and teacher editability.
7. Generate questions and show edit/delete/add functionality.
8. Show print answer sheet preview.
9. Move to scan responses.
10. Review uncertain answers.
11. Generate learning groups.
12. Expand one group and show why it was created.
13. Open critical insights briefly.
14. Plan action for one group.
15. Show execute/schedule and reminders.
16. Show recheck generation and final improvement insight.
17. Open Private Insights for Aditi.
18. Open Student module as Aditi.
19. Show teacher-assigned action and parent companion mode.
20. Open Headmaster module.
21. Show school-level risk and teacher-support view.

This sequence demonstrates the full loop without overwhelming the evaluator.

---

## 26. One-Sentence Pitch

MARG turns everyday classroom evidence into teacher-approved learning groups, practical remediation plans, and follow-up checks, so teachers know who needs help, why, and what to do next.
