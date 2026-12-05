import { conditionExtraction } from './condition-extraction.mjs';
import { fileLengthHard, fileLengthTarget } from './file-length.mjs';
import { methodComplexity } from './method-complexity.mjs';
import { methodNaming } from './method-naming.mjs';
import { nestingDepth } from './nesting-depth.mjs';
import { stepCount } from './step-count.mjs';

/** The structural rules for the code of the package (method-complexity, file-length, method-naming, step-count, nesting-depth, condition-extraction) as an ESLint plugin. */
export default {
    meta: { name: 'studeo' },
    rules: {
        'condition-extraction': conditionExtraction,
        'file-length-hard': fileLengthHard,
        'file-length-target': fileLengthTarget,
        'method-complexity': methodComplexity,
        'method-naming': methodNaming,
        'nesting-depth': nestingDepth,
        'step-count': stepCount,
    },
};
