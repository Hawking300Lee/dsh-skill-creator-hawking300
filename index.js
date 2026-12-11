// dsh-skill-creator-hawking300 — DeepSeek Harness plugin layer.
// Registers two skills and two slash commands:
//   /skill-creator-hawking300  interview-driven distillation of a long reasoning
//                              episode into a reusable SKILL.md
//   /zh-grill-me               relentless multiple-choice interrogation of a
//                              plan, design or conclusion
// Command handlers only start the turn; every question is asked through the
// host's ask_user_question popup, so no client UI code lives here.
import { readFileSync } from 'node:fs'
import { join, sep, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { randomUUID } from 'node:crypto'

export const name = 'skill-creator-hawking300'
export const inject = ['skills', 'commands']

const PACKAGE_DIR = dirname(fileURLToPath(import.meta.url))
const SKILLS_DIR = join(PACKAGE_DIR, 'skills').split(sep).join('/')

function readSkillBody(id) {
  try {
    return readFileSync(join(SKILLS_DIR, id, 'SKILL.md'), 'utf8').trim()
  } catch {
    return ''
  }
}

/** Build the user-role message that opens a command-started turn. */
function userMessage(text) {
  return {
    id: randomUUID(),
    role: 'user',
    content: [{ type: 'text', text }],
    source: { kind: 'user' },
  }
}

const CREATOR_DESCRIPTION =
  'SKILL-CREATOR-HAWKING300: distill a finished piece of long reasoning into a reusable SKILL.md through at most five multiple-choice questions, then hand it to /zh-grill-me as a final gate. Use when the user wants to turn what was just figured out into a skill, template or SOP.'

const CREATOR_WHEN =
  'The user wants a concluded reasoning episode, decision or workflow turned into a reusable skill file: "make this a skill", "沉淀成 skill", "把这个结论做成技能", "写份 SOP 存档".'

const GRILL_DESCRIPTION =
  'ZH-GRILL-ME: interrogate the user about a plan, design or conclusion one multiple-choice question at a time until every branch of the decision tree is resolved. Use for "grill me", "拷问我", "帮我挑毛病", "这个结论有没有漏洞".'

const GRILL_WHEN =
  'The user asks to be grilled, stress-tested or cross-examined about a plan, design, conclusion or skill before committing to it.'

function creatorPrompt(rawInput) {
  const seed = rawInput.trim()
  return [
    '用户刚执行了 /skill-creator-hawking300。',
    '请加载技能 skill-creator-hawking300，严格按它的流程执行。',
    seed.length > 0
      ? `本次要蒸馏的对象（用户在命令后直接写的）：${seed}`
      : '本次要蒸馏的对象：本次会话里刚刚得出的那段推理与结论。先从对话里自己把它复述成三行摘要，再开始提问。',
    '硬性要求：所有提问必须用 ask_user_question 弹窗，一次一题，最多五题；能从上下文推断的一律自己填，不要问。',
  ].join('\n')
}

function grillPrompt(rawInput) {
  const mode = rawInput.trim()
  return [
    '用户刚执行了 /zh-grill-me。',
    '请加载技能 zh-grill-me（若已装载 grill-me-hawking300 则直接沿用它的问答规则），立刻开始拷问。',
    mode.length > 0 ? `强度与对象按用户所写：${mode}` : '强度默认「标准」，对象默认是本次会话正在讨论的方案或结论。',
    '硬性要求：所有提问必须用 ask_user_question 弹窗，一次一题，每题 2–4 个具体选项，推荐项放第一位并在标签后加“(Recommended)” 。不要用纯文本提问。',
  ].join('\n')
}

function startTurn(invocation, text) {
  try {
    invocation.agent.followup(userMessage(text))
    return { kind: 'success', text: '已开始，接下来用弹窗问你。' }
  } catch (error) {
    return {
      kind: 'error',
      text: `无法启动对话：${error instanceof Error ? error.message : String(error)}`,
    }
  }
}

export function apply(ctx) {
  const creatorBody = readSkillBody('skill-creator-hawking300')
  if (creatorBody.length > 0) {
    ctx.skills.register({
      name: 'skill-creator-hawking300',
      description: CREATOR_DESCRIPTION,
      whenToUse: CREATOR_WHEN,
      invocation: { modelInvocable: true, userInvocable: true },
      source: 'plugin',
      content: creatorBody,
      resourceBase: { kind: 'directory', path: join(SKILLS_DIR, 'skill-creator-hawking300') },
    })
  }

  const grillBody = readSkillBody('zh-grill-me')
  if (grillBody.length > 0) {
    ctx.skills.register({
      name: 'zh-grill-me',
      description: GRILL_DESCRIPTION,
      whenToUse: GRILL_WHEN,
      invocation: { modelInvocable: true, userInvocable: true },
      source: 'plugin',
      content: grillBody,
      resourceBase: { kind: 'directory', path: join(SKILLS_DIR, 'zh-grill-me') },
    })
  }

  ctx.commands.register({
    name: 'skill-creator-hawking300',
    description: '把一段推理蒸馏成可复用的 SKILL.md（问答式，最多五问）',
    input: { hint: '[要蒸馏的内容，可留空=用当前对话]' },
    recordInput: true,
    handler: (invocation) => startTurn(invocation, creatorPrompt(invocation.rawInput ?? '')),
  })

  ctx.commands.register({
    name: 'zh-grill-me',
    description: '拷问我的方案或结论，一次一问直到没有分支',
    input: { hint: '[轻|标准|不留情] [拷问对象]' },
    recordInput: true,
    handler: (invocation) => startTurn(invocation, grillPrompt(invocation.rawInput ?? '')),
  })
}
