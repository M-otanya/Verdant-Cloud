'use strict';

const scenarios = Object.freeze({
  support: {
    title: 'Find the last known fix',
    question: '“Why didn’t the approval alert arrive?”',
    steps: ['Someone asks in Slack.', 'The assistant searches approved support material.', 'Slack shows a suggested fix and its source.']
  },
  requests: {
    title: 'Send an equipment request for approval',
    question: '“Can I order a replacement monitor?”',
    steps: ['A teammate submits the request in Slack.', 'The request is added to an approval queue.', 'A manager decides, and Slack shows the decision. No order is placed automatically.']
  },
  jira: {
    title: 'Review a change before Jira is updated',
    question: '“Should we raise this ticket’s priority?”',
    steps: ['The workflow retrieves the current ticket details.', 'It prepares a proposed change and rationale.', 'An authorized person approves or declines. Jira changes only after approval.']
  }
});

const demoSample = Object.freeze({
  support: {
    channel:'Slack · #helpdesk', state:'Answer ready', title:'Check the bot’s channel access',
    body:'The sample runbook says to confirm the approval bot can post in the destination channel, then retry a test alert.',
    source:'Sample source: RB-17 · Approval alert runbook'
  },
  requests: {
    channel:'Slack · #team-requests', state:'Manager approved', title:'Replacement monitor approved',
    body:'The request was routed to a manager and the requester was notified. The team still places the order.',
    source:'Sample request: REQ-104 · No purchase placed'
  },
  jira: {
    channel:'Jira · DEMO-24', state:'Awaiting approval', title:'Proposed change: Medium → High',
    body:'The demo request describes a blocked workflow. An authorized reviewer can accept or decline the proposed priority.',
    source:'Sample draft only · Jira has not been updated'
  }
});
const runDemo = document.querySelector('#run-scenario');
const sampleResult = document.querySelector('#scenario-result');
const demoSafe = document.querySelector('#demo-safe');
const resultFields = {
  channel:document.querySelector('#result-channel'), state:document.querySelector('#result-state'),
  title:document.querySelector('#result-heading'), body:document.querySelector('#result-body'),
  source:document.querySelector('#result-source')
};
let activeSample = 'support';
runDemo.hidden = false;
demoSafe.hidden = false;
runDemo.addEventListener('click', () => {
  const sample = demoSample[activeSample];
  for (const key of Object.keys(resultFields)) resultFields[key].textContent = sample[key];
  sampleResult.dataset.tone = activeSample;
  sampleResult.hidden = false;
  runDemo.setAttribute('aria-expanded','true');
  sampleResult.classList.remove('result-reveal');
  requestAnimationFrame(() => {
    if (!sampleResult.hidden) sampleResult.classList.add('result-reveal');
  });
});

function setScenario(key) {
  activeSample = Object.hasOwn(scenarios, key) ? key : 'support';
  sampleResult.hidden = true;
  sampleResult.classList.remove('result-reveal');
  runDemo.setAttribute('aria-expanded','false');
  const example = scenarios[activeSample];
  document.querySelector('#scenario-title').textContent = example.title;
  document.querySelector('#scenario-question').textContent = example.question;
  const items = example.steps.map((step) => {
    const li = document.createElement('li');
    li.textContent = step;
    return li;
  });
  document.querySelector('#scenario-steps').replaceChildren(...items);
  document.querySelectorAll('[data-select]').forEach((control) => {
    control.setAttribute('aria-pressed', String(control.dataset.select === activeSample));
  });
}

const controls = document.querySelector('#scenario-controls');
controls.hidden = false;
controls.addEventListener('click', (event) => {
  const target = event.target.closest('button[data-select]');
  if (target) setScenario(target.dataset.select);
});
document.querySelectorAll('[data-demo]').forEach((link) => {
  link.addEventListener('click', () => {
    setScenario(link.dataset.demo);
    document.querySelector('#demo-title').focus({preventScroll:true});
  });
});

const form = document.querySelector('#brief-form');
const draft = document.querySelector('#draft');
const status = document.querySelector('#copy-status');
const type = form.elements.type;
const briefCopy = {
  business: {
    task: ['What task repeats?', 'e.g. Equipment requests get lost in Slack'],
    tools: ['Which tools are involved?', 'e.g. Slack and Airtable'],
    outcome: ['What should happen instead?', 'e.g. Route requests to a manager and report the decision']
  },
  training: {
    task: ['What would you like to learn or build?', 'e.g. Build a support assistant that cites its sources'],
    tools: ['What have you used before?', 'e.g. Python, AWS basics, or none yet'],
    outcome: ['What do you want to be able to do?', 'e.g. Build and explain the workflow on my own']
  }
};
const liveInputs = ['task', 'tools', 'outcome'];
const saved = Object.fromEntries(Object.keys(briefCopy).map((key) => [key, {task:'', tools:'', outcome:''}]));
let currentType = type.value;
function changeBrief(next) {
  if (!Object.hasOwn(briefCopy, next)) return;
  for (const field of liveInputs) saved[currentType][field] = form.elements[field].value;
  if (next !== currentType) {
    document.querySelector('#draft-panel').hidden = true;
    draft.value = '';
    status.textContent = '';
  }
  currentType = next;
  type.value = next;
  for (const field of liveInputs) {
    const input = form.elements[field];
    const [label, placeholder] = briefCopy[next][field];
    document.querySelector('#' + field + '-label').textContent = label;
    input.placeholder = placeholder;
    input.value = saved[next][field];
    input.setCustomValidity('');
  }
}
type.addEventListener('change', () => changeBrief(type.value));
document.querySelectorAll('[data-brief]').forEach((link) => {
  link.addEventListener('click', () => {
    changeBrief(link.dataset.brief);
    type.focus({preventScroll:true});
  });
});
document.querySelectorAll('[data-track]').forEach((button) => {
  button.hidden = false;
  button.addEventListener('click', () => {
    changeBrief('training');
    if (!form.elements.task.value.trim()) form.elements.task.value = button.dataset.track;
    document.querySelector('#brief').scrollIntoView();
    form.elements.task.focus({preventScroll:true});
  });
});
changeBrief(currentType);
const requiredFields = [form.elements.task, form.elements.outcome];
form.hidden = false;
requiredFields.forEach((field) => field.addEventListener('input', () => field.setCustomValidity('')));
form.addEventListener('submit', (event) => {
  event.preventDefault();
  for (const field of requiredFields) {
    if (!field.value.trim()) {
      field.setCustomValidity('Please describe this in a few words.');
      field.reportValidity();
      return;
    }
  }
  const fields = new FormData(form);
  const task = String(fields.get('task')).trim();
  const tools = String(fields.get('tools')).trim() || 'Not specified';
  const outcome = String(fields.get('outcome')).trim();
  const training = currentType === 'training';
  draft.value = ['Verdant Cloud ' + (training ? 'training' : 'business automation') + ' inquiry', '',
    (training ? 'Learning topic: ' : 'Task: ') + task,
    (training ? 'Prior experience: ' : 'Tools: ') + tools, 'Desired outcome: ' + outcome].join('\n');
  status.textContent = '';
  document.querySelector('#draft-panel').hidden = false;
  document.querySelector('#draft-title').focus();
});
document.querySelector('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(draft.value);
    status.textContent = 'Brief copied. Nothing has been sent.';
  } catch {
    draft.focus();
    draft.select();
    status.textContent = 'Press Ctrl+C or Cmd+C to copy the selected text.';
  }
});
