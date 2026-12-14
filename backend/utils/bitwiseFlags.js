const DOC_STATUS = Object.freeze({
    DRAFT: 1 << 0,       // 1
    VERIFIED: 1 << 1,    // 2
    APPROVED: 1 << 2,    // 4
    LOCKED: 1 << 3,      // 8
    ARCHIVED: 1 << 4     // 16
});

const hasFlag = (currentStatus, flagToCheck) => (currentStatus & flagToCheck) === flagToCheck;
const addFlag = (currentStatus, flagToAdd) => currentStatus | flagToAdd;
const removeFlag = (currentStatus, flagToRemove) => currentStatus & ~flagToRemove;

module.exports = {
    DOC_STATUS,
    hasFlag,
    addFlag,
    removeFlag
};