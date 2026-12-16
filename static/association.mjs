/** V3 comparison retains its historical targeted annotations; V4 uses the source-neutral core. */
import {AssociationAnalyser as Core} from './association-core.mjs?v=joint-cleverness-v10';
import {pairEvidence,phraseCoverage} from './phrase-evidence.mjs?v=unified-pairs-v1';
export * from './association-core.mjs?v=joint-cleverness-v10';
export class AssociationAnalyser extends Core{constructor(e,semantic,cleverness){super(e,semantic,cleverness,{pairEvidence,phraseCoverage});}}
