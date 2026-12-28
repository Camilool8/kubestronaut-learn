/** Where a lesson's exam questions are on its chapter's page: the group ("questions-4-4"), and one question ("q-4-4-1"). */
export const questionsId = (lesson: string) => `questions-${lesson.replace(".", "-")}`;
export const questionId = (lesson: string, index: number) => `q-${lesson.replace(".", "-")}-${index + 1}`;
