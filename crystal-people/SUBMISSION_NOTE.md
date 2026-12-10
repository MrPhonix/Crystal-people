# Short note

**Why I used AI this way**

A review tool is only as good as the feedback in it, so I put AI where feedback is written and where it is read.

1. **Review coach (manager).** Before submitting, it flags comments that contradict the scores (for example "always on time" with Attendance 2), points out vague wording and suggests a clearer comment. It is told not to invent facts, it leaves [add example] gaps, and the manager stays in control. If the AI is down, the review can still be submitted.
2. **Trend and next steps (employee and manager).** It turns the last 3 reviews into a plain-English summary with 3 actions. Score changes are calculated in code and passed to the model, so it is not asked to do the arithmetic.

I did not use AI for "who hasn't been reviewed". That is a simple database question, and code answers it exactly. Employee names are not sent to the AI provider as fields (comments are sent as written).

**What I would improve with more time**

- Real authentication (Supabase Auth) with per-user Row Level Security
- A test set of sample reviews to measure how often the coach is right or raises false alarms
- Save AI summaries instead of regenerating them, and add rate limits
- Review edit history, so changes after submission are visible
- Multiple managers and teams
