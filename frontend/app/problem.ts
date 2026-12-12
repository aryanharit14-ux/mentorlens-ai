export type Exercise = {
  slug: string;
  title: string;
  topic: string;
  difficulty: string;
  task: string;
  code: string;
  hints: string[];
  explanation: string;
  trace: string[];
  examples: string[];
};
export const binary: Exercise = {
  slug: "binary-search",
  title: "The stuck search",
  topic: "Binary search",
  difficulty: "Easy",
  task: "Find the index of 7 in [3, 7]. The search keeps checking 3. Can you make it move forward?",
  code: `def search(nums, target):
    left, right = 0, len(nums) - 1
    while left <= right:
        mid = (left + right) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            left = mid
        else:
            right = mid - 1
    return -1`,
  hints: [
    "What must happen to the search interval after every unsuccessful comparison?",
    "Trace the two remaining indices. Which one did you already rule out?",
    "Look at the assignment to left when the midpoint value is too small. Can left stay the same?",
  ],
  explanation:
    "Use left = mid + 1. The midpoint was already checked and is too small, so the next candidate must be to its right.",
  trace: ["left 0 · mid 0 · right 1", "left 0 · mid 0 · right 1"],
  examples: [
    "[3, 7], 7 → 1",
    "[3, 7], 3 → 0",
    "[3, 7], 5 → -1",
    "[7], 7 → 0",
    "[], 7 → -1",
  ],
};
