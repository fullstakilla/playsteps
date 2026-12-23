import { Reward } from './Reward'
import { RewardStory } from './RewardStory'
import { Quiz } from './Quiz'
import { QuizStory } from './QuizStory'
import { Phrases } from './Phrases'
import { PhrasesStory } from './PhrasesStory'
import { Breakdown } from './Breakdown'
import { BreakdownStory } from './BreakdownStory'
import { Plan } from './Plan'
import { PlanStory } from './PlanStory'

const examples = {
  Reward: { standalone: Reward, story: RewardStory },
  Quiz: { standalone: Quiz, story: QuizStory },
  Phrases: { standalone: Phrases, story: PhrasesStory },
  Breakdown: { standalone: Breakdown, story: BreakdownStory },
  Plan: { standalone: Plan, story: PlanStory },
}

export type ExampleName = keyof typeof examples

export function Example({ name, story, ru }: { name: ExampleName; story: boolean; ru: boolean }) {
  const Demo = story ? examples[name].story : examples[name].standalone
  return <Demo ru={ru} />
}
