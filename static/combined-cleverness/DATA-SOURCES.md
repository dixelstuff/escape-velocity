# Combined Cleverness data

This release uses the existing GloVe model and frozen original/expanded vocabulary
bindings. It does not contain another copy of the word vectors or word frequencies.
Contact policies and their synchronous index remain unchanged in `CONTACT-SOURCES.md`.

Association evidence comes from Small World of Words English (SWOW-EN):
De Deyne, S., Navarro, D. J., Perfors, A., Brysbaert, M., & Storms, G. (2019).
The “Small World of Words” English word association norms for over 12,000 cue words.
Behavior Research Methods, 51, 987–1006.
https://doi.org/10.3758/s13428-018-1115-7
Project and source terms: https://smallworldofwords.org/en/project/research
https://github.com/SimonDeDeyne/SWOWEN-2018
The project owner confirmed permission for Word Golf publication of processed
association data on 6 December 2026. This confirmation is the publication basis;
it does not change the original source terms or claim independently inspected correspondence.

Human multiword-expression familiarity comes from Muraki et al. (2023),
https://doi.org/10.3758/s13428-022-01912-6 and https://osf.io/ksypa/ .
The research provenance, respondent counts, missingness and source-expression IDs
remain in the offline research records. The runtime stores sufficient recognition
statistics, not the source participant responses.

Dictionary-pair support derives from the existing frozen WordNet / Open English
Wordnet / Wiktionary contact union; see ../CONTACT-SOURCES.md. Its presence is a
model input and does not grant any new contact or arrival permission.

The sparse reviewed promotion view contains 846 reviewed entries (all known grades and 635 positive weights). Accepted user corrections supersede the earlier grades; unresolved review flags remain held.
The approved dataset filter retains 666 source-dataset entries and 180 explicit
outside-dataset grade-4/5 exceptions, with all user adjudications applied. The 299
excluded former entries no longer have promotion grades or weights in this view.
New positive weights require direct human norm support with at least eight respondents;
explicit inherited reviewed weights remain frozen exceptions. Missing familiarity
does not imply either zero human recognition or full promotion. The compiler
preserves raw recognition, association, contact and promotion as separate fields.
No arrival permission is assigned by this scorer release.

## Unified effective-grade catalogue, v5 (9 December 2026)

The current promotion view has 3,983 reviewed grade records, 2,651 with positive
norm-backed/inherited weights. It is generated with contact/arrival membership
from the same frozen master, accepted grades, user locks and pending-hold policy.
Fifteen retained historical-only low-grade records acquire no positive weight.
SEAT–PITCH is removed from current membership without assigning a numerical grade.
Original SWOW/human/dictionary evidence, native geometry and the fixed monotone
head remain unchanged; these source facts do not independently grant mechanical
permission. Offline source/recognition/grading evidence is preserved outside the
browser package. See `reports/unified-pairs-release-2026-12-09/README.md` and its
hash-bound freeze/build checks. Previous releases and source acknowledgements
above remain historical provenance.
