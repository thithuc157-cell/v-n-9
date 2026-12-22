# Security Specification — Văn 9 Kết Nối (Firestore Rules TDD)

## 1. Data Invariants
1. **Max 2 Attempts per Student per Assessment**: Document ID at `/student_submissions/{submissionId}` MUST equal `studentKey + '__' + assessmentId + '__lan' + string(attempt)` where `attempt` is strictly `1` or `2`. Since students only have `create` permission (never `update`), Firestore prevents overwriting Attempt 1 or Attempt 2 or creating Attempt 3.
2. **No Self-Grading**: Student `create` payloads MUST NOT contain `teacherEssayScore`, `teacherComment`, or `gradedAt`.
3. **Strict PII Privacy**: `get` and `list` on `/student_submissions` are strictly restricted to `isTeacher()` (`email == 'thithuc157@gmail.com'` with `email_verified == true`, or listed in `/admins/{uid}`).
4. **Server Timestamps Only**: `submittedAt == request.time` on `create`; `gradedAt == request.time` on teacher `update`.
5. **Immutable Student Fields on Grade Update**: Teacher `update` may ONLY affect `['teacherEssayScore', 'teacherComment', 'gradedAt']`.
6. **Strict Bounds & Keys**: All strings, lists, and maps enforce exact allowed keys and max sizes.

## 2. The "Dirty Dozen" Attack Payloads (All MUST Return PERMISSION_DENIED)
1. **Attempt 3 Bypass**: `create` with `attempt: 3` and docId `...__lan3`.
2. **Spoofed Doc ID**: `create` with `attempt: 1` but docId `other__de__lan2`.
3. **Student Self-Grade**: `create` including `"teacherEssayScore": 10`.
4. **Shadow Ghost Field**: `create` including `"isAdmin": true`.
5. **Fake Client Timestamp**: `create` with `submittedAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
6. **Oversized Essay**: `create` with `essayAnswers.essayText` length `> 4000` chars.
7. **ID Poisoning**: `create` with docId containing spaces/slashes or length `> 128`.
8. **Blanket Student List**: Unauthenticated or non-teacher `list` on `/student_submissions`.
9. **Student Read Other Student**: Non-teacher `get` on `/student_submissions/9a1_an__de_anh_trang__lan1`.
10. **Unverified Admin Email Spoof**: Auth token with `email == 'thithuc157@gmail.com'` and `email_verified: false` attempting `list`.
11. **Teacher Overwrite Essay**: Teacher `update` trying to modify `fullName` or `quizScore` alongside `teacherEssayScore`.
12. **Self-Assigned Admin**: Any client attempting `create` on `/admins/{uid}`.
