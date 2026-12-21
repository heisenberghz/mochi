import { spawn } from 'node:child_process';
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const require = createRequire(import.meta.url);
const electronPath = require('electron');

const resultFile = join(process.cwd(), 'smoke-result.json');
const recoverFile = join(process.cwd(), 'smoke-recover.json');
const imageFile = join(process.cwd(), 'smoke-result.png');

rmSync(resultFile, { force: true });
rmSync(recoverFile, { force: true });
rmSync(imageFile, { force: true });

// The smoke run keeps its save in the temp folder, which survives from one
// run to the next. Assertions like "the pet greets a brand-new user" must
// test the app, not leftovers of the previous run, so start from a clean
// save every time.
rmSync(join(tmpdir(), 'mochi-smoke'), { force: true, recursive: true });

if (!existsSync(join(process.cwd(), 'out/main/index.js'))) {
  console.error('Build output missing. Run `npm run build` first.');
  process.exit(1);
}

function runPhase(args, timeoutMs) {
  return new Promise((resolve, reject) => {
    const child = spawn(electronPath, ['.', ...args], {
      cwd: process.cwd(),
      env: { ...process.env, MOCHI_TEST: '1' },
      stdio: 'inherit',
    });

    const timer = setTimeout(() => {
      console.error(`Smoke test timed out after ${timeoutMs / 1000}s.`);
      child.kill();
      reject(new Error('timed out'));
    }, timeoutMs);

    child.on('exit', (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        reject(new Error(`Electron exited with code ${code}`));
        return;
      }
      resolve();
    });
  });
}

function check(condition, message, detail) {
  if (condition) return;
  console.error(message, detail ?? '');
  process.exit(1);
}

async function main() {
  // --- Phase one: the app itself -------------------------------------------

  await runPhase(['--smoke-test'], 40_000);

  check(existsSync(resultFile), 'Smoke result file was not written.');

  const result = JSON.parse(readFileSync(resultFile, 'utf8'));
  console.log('Smoke result:', JSON.stringify(result, null, 2));

  check(result.visible, 'Pet window flags are wrong: it is not visible.');
  check(result.alwaysOnTop, 'Pet window flags are wrong: it is not always on top.');
  check(result.focusable === false, 'Pet window flags are wrong: it can take focus.');
  check(result.dom?.root, 'Pet renderer did not mount.');
  check(result.dom?.svg, 'Pet renderer did not mount.');
  check(
    result.dom?.look === 'mochi',
    'The pet did not start with the classic Mochi look.',
    result.dom?.look,
  );
  check(
    result.dom?.cosmetics === false,
    'The pet still carries the removed cosmetics attribute.',
    result.dom?.cosmetics,
  );
  check(result.pngBytes > 0 && !result.captureEmpty, 'Pet renderer produced no pixels.');

  // The art must sit exactly where the click target expects it.
  const rect = result.dom?.spriteRect;
  check(
    rect?.left === 60 && rect?.top === 134,
    'The pet art is not where the click target expects it.',
    rect,
  );
  check(
    rect?.width === 200 && rect?.height === 220,
    'The pet art is not the size the click target expects.',
    rect,
  );

  // The drift guard warns when the art and the click target disagree.
  const drift = (result.diagnostics ?? []).filter((line) =>
    String(line).includes('drifted'),
  );
  check(drift.length === 0, 'The pet art has drifted from the click target.', drift);

  const den = result.den;
  check(den, 'Den window did not open.');
  check(den.visible, 'Den window did not open.');
  check(den.dom?.root, 'Den renderer did not mount.');
  check(
    Array.isArray(den.dom.nav) && den.dom.nav.includes('Settings'),
    'Den navigation is incomplete.',
    den.dom.nav,
  );
  check(
    Array.isArray(den.dom.nav) && den.dom.nav.includes('Looks'),
    'Den navigation is missing the Looks tab.',
    den.dom.nav,
  );
  check(
    Array.isArray(den.dom.nav) && !den.dom.nav.includes('Locker'),
    'The Den still shows the removed Locker tab.',
    den.dom.nav,
  );
  check(
    typeof den.dom.ring === 'string' && /^\d{2}:\d{2}$/.test(den.dom.ring),
    'Den focus timer is not rendered.',
    den.dom.ring,
  );
  check(den.pngBytes > 0 && !den.captureEmpty, 'Den renderer produced no pixels.');

  const focusTab = den.tabs?.Focus;
  check(focusTab, 'The Den focus tab did not render.');
  check(
    focusTab.fields >= 4,
    'The Den focus configuration editor is missing.',
    focusTab.fields,
  );
  check(
    Array.isArray(focusTab.buttons) && focusTab.buttons.includes('Skip'),
    'The Den focus view has no Skip button.',
    focusTab.buttons,
  );

  const settingsTab = den.tabs?.Settings;
  check(settingsTab, 'The Den settings tab did not render.');
  check(settingsTab.inputs >= 2, 'The Den settings tab has no controls.', settingsTab.inputs);

  const looksTab = den.tabs?.Looks;
  check(looksTab, 'The Den looks tab did not render.');
  check(
    looksTab.lookCards === 6,
    'The Den looks tab does not show all six looks.',
    looksTab.lookCards,
  );

  const lookFlow = result.lookFlow ?? {};
  check(!lookFlow.error, 'Looks flow threw.', lookFlow.error);
  check(
    lookFlow.tab?.title === 'Looks',
    'The Den did not open the Looks tab.',
    lookFlow.tab?.title,
  );
  const lookCards = lookFlow.tab?.cards ?? [];
  check(
    Array.isArray(lookCards) && lookCards.length === 6,
    'The Looks tab does not show six look cards.',
    lookCards.length,
  );
  const expectedLooks = [
    ['mochi', 'Mochi'],
    ['darth-vader', 'Darth Vader'],
    ['charmander', 'Charmander'],
    ['grogu', 'Grogu'],
    ['spider-man-pixel', 'Spider-Man (Pixel)'],
    ['spider-man-chibi', 'Spider-Man (Chibi)'],
  ];
  for (const [id, name] of expectedLooks) {
    const card = lookCards.find((item) => item.look === id);
    check(card, `The Looks tab is missing ${name}.`, lookCards);
    check(card.label === name, `${name} has the wrong label in the Looks tab.`, card.label);
    check(
      card.preview === id,
      `${name} does not have its own live preview in the Looks tab.`,
      card.preview,
    );
  }
  const wearingAtStart = lookCards.filter((card) => card.wearing);
  check(
    wearingAtStart.length === 1 &&
      wearingAtStart[0].look === 'mochi' &&
      wearingAtStart[0].tag === 'Wearing',
    'The Looks tab does not start with Mochi marked Wearing.',
    wearingAtStart,
  );
  check(
    lookCards.filter((card) => card.tag === 'Free').length === 5,
    'The other five looks are not all offered as free.',
    lookCards.map((card) => card.tag),
  );
  check(
    typeof lookFlow.tab?.note === 'string' &&
      /free/i.test(lookFlow.tab.note) &&
      /stay exactly the same/i.test(lookFlow.tab.note),
    'The Looks tab does not say that looks are free and progress stays the same.',
    lookFlow.tab?.note,
  );
  check(
    lookFlow.before?.look === 'mochi',
    'The pet did not start the Looks check as Mochi.',
    lookFlow.before,
  );
  check(
    lookFlow.after?.look === 'grogu',
    'Choosing Grogu in the Looks tab did not switch the look.',
    lookFlow.after,
  );
  check(
    lookFlow.petLook === 'grogu',
    'The pet sprite did not change to the chosen look.',
    lookFlow.petLook,
  );
  check(
    lookFlow.selected?.look === 'grogu' &&
      lookFlow.selected?.label === 'Grogu' &&
      lookFlow.selected?.wearing === true &&
      lookFlow.selected?.tag === 'Wearing',
    'The chosen look is not marked Wearing in the Looks tab.',
    lookFlow.selected,
  );
  check(
    lookFlow.selectedCount === 1,
    'More than one look is marked Wearing.',
    lookFlow.selectedCount,
  );
  for (const field of [
    'energy',
    'mood',
    'xp',
    'level',
    'focusStatus',
    'focusPhase',
    'remainingMs',
    'completedToday',
    'focusedMsToday',
  ]) {
    check(
      lookFlow.after?.[field] === lookFlow.before?.[field],
      `Switching looks changed ${field}.`,
      { before: lookFlow.before, after: lookFlow.after },
    );
  }

  const flow = result.focusFlow ?? {};
  check(!flow.error, 'Focus flow threw.', flow.error);
  check(flow.running?.status === 'running', 'Focus did not start.', flow.running);
  check(flow.running?.behavior === 'focus', 'Pet did not enter focus behavior.', flow.running);
  check(flow.paused === 'paused', 'Focus did not pause.', flow.paused);
  check(flow.stopped === 'idle', 'Focus did not stop.', flow.stopped);
  check(
    flow.behaviorAfterStop === 'idle',
    'Pet stayed in focus after stop.',
    flow.behaviorAfterStop,
  );
  check(
    flow.configWorkMin === 50,
    'The focus configuration did not change.',
    flow.configWorkMin,
  );

  console.log('Phase 1 assertions passed.');

  // --- The window and the pet's behaviour ----------------------------------

  const win = result.windowChecks ?? {};
  check(!win.error, 'The window checks threw.', win.error);

  // The pet can be placed anywhere on the whole display, including over the
  // taskbar and against the top and side edges, with a strip left visible.
  const placement = win.placement ?? {};
  const display = placement.display ?? {};
  const margin = placement.margin ?? 48;
  const near = (a, b) => typeof a === 'number' && Math.abs(a - b) <= 1;
  check(
    near(placement.bottomRight?.left, (display.x ?? 0) + (display.width ?? 0) - margin) &&
      near(placement.bottomRight?.top, (display.y ?? 0) + (display.height ?? 0) - margin),
    'The pet cannot be placed against the bottom-right edge.',
    placement,
  );
  check(
    (placement.bottomRight?.bottom ?? 0) > (placement.workAreaBottom ?? 0),
    'The pet cannot sit over the taskbar.',
    placement,
  );
  check(
    near(placement.topLeft?.right, (display.x ?? 0) + margin) &&
      near(placement.topLeft?.bottom, (display.y ?? 0) + margin),
    'The pet cannot be placed against the top-left edge.',
    placement,
  );
  check(
    placement.inside?.requested?.x === placement.inside?.got?.x &&
      placement.inside?.requested?.y === placement.inside?.got?.y,
    'The pet did not stay exactly where it was placed.',
    placement,
  );

  // The pet must keep living while it is hidden.
  check(
    (win.hiddenBroadcasts ?? 0) > 0,
    'The pet stopped living while it was hidden.',
    win.hiddenBroadcasts,
  );

  // Reduced motion must stop the window moving.
  check(win.reducedMotion?.active === true, 'Reduced motion was not reported.', win.reducedMotion);
  check(
    win.reducedMotion?.moved === 0,
    'The pet still walked with reduced motion on.',
    win.reducedMotion,
  );

  // With motion on, the pet must walk at the documented speed.
  const walkSpeed = (win.walk?.distance ?? 0) / ((win.walk?.durationMs ?? 1) / 1000);
  check(
    walkSpeed >= 60 && walkSpeed <= 90,
    'The pet is not walking at the documented speed.',
    { speed: walkSpeed, ...win.walk },
  );

  // Dropping near a corner must leave the pet exactly where she was dropped.
  const drop = win.drop ?? {};
  check(
    drop.mid?.x === drop.start?.x && drop.mid?.y === drop.start?.y,
    'The pet moved right after being dropped.',
    drop,
  );
  check(
    drop.end?.x === drop.start?.x && drop.end?.y === drop.start?.y,
    'The pet snapped away from where it was dropped.',
    drop,
  );

  // The Den must not be able to claim the welcome message.
  check(
    win.welcomeFromDen?.ok === false,
    'The Den was able to claim the welcome message.',
    win.welcomeFromDen,
  );

  console.log('Window and behaviour assertions passed.');

  // --- The power events ----------------------------------------------------

  const power = result.powerFlow ?? {};
  check(!power.error, 'The power flow threw.', power.error);
  check(
    power.duringSleep?.status === 'paused',
    'Suspending did not pause the session.',
    power.duringSleep,
  );
  check(
    power.duringSleep?.pauseReason === 'suspend',
    'The pause did not say it was a suspend.',
    power.duringSleep,
  );
  check(
    power.duringSleep?.remainingMs > 0,
    'The session lost its remaining time when the machine slept.',
    power.duringSleep,
  );
  check(
    power.duringSleep.remainingMs <= power.beforeSleep + 50 &&
      power.duringSleep.remainingMs > power.beforeSleep - 1500,
    'The session did not keep its remaining time when the machine slept.',
    { before: power.beforeSleep, during: power.duringSleep },
  );
  check(
    power.afterWake?.status === 'paused',
    'Waking up restarted the session by itself.',
    power.afterWake,
  );
  check(
    power.afterWake?.pauseReason === 'suspend',
    'The pause reason changed on wake.',
    power.afterWake,
  );
  check(
    Math.abs((power.afterWake?.remainingMs ?? 0) - (power.duringSleep?.remainingMs ?? 0)) <= 50,
    'Waking up consumed part of the session.',
    { during: power.duringSleep, after: power.afterWake },
  );
  check(
    power.whileLocked?.status === 'paused',
    'Locking did not pause the session.',
    power.whileLocked,
  );
  check(
    power.whileLocked?.pauseReason === 'lock',
    'The pause did not say it was a lock.',
    power.whileLocked,
  );
  check(
    power.afterUnlock?.status === 'paused',
    'Unlocking restarted the session by itself.',
    power.afterUnlock,
  );

  console.log('Power event assertions passed.');

  // --- Phase two: launch again and see what comes back ---------------------

  await runPhase(['--smoke-test=recover'], 40_000);

  check(existsSync(recoverFile), 'The recovery file was not written.');

  const recovered = JSON.parse(readFileSync(recoverFile, 'utf8'));
  console.log('Recovered state:', JSON.stringify(recovered, null, 2));

  check(
    recovered.focus?.status === 'paused',
    'A session left running did not come back paused.',
    recovered.focus,
  );
  check(
    recovered.focus?.pauseReason === 'recovered',
    'The recovered session did not say why it was paused.',
    recovered.focus,
  );
  check(
    recovered.focus?.remainingMs > 0 && recovered.focus.remainingMs <= 50 * 60_000,
    'The recovered session lost its remaining time.',
    recovered.focus?.remainingMs,
  );
  check(
    recovered.config?.workMin === 50,
    'The session length did not survive the restart.',
    recovered.config,
  );
  check(
    recovered.look === 'grogu',
    'The chosen look did not survive the restart.',
    recovered.look,
  );
  check(
    recovered.spriteLook === 'grogu',
    'The pet did not come back with the chosen look.',
    recovered.spriteLook,
  );

  console.log('Recovery assertions passed.');
  console.log('Smoke assertions passed.');
}

main().catch((error) => {
  console.error(error?.message ?? error);
  process.exit(1);
});
