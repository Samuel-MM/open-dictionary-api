import { useEffect, useId, useRef, useState, type SubmitEvent } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Dict } from '@/i18n/ui';
import {
  EXAMPLE_WORDS,
  ROUTE_IDS,
  buildCurl,
  buildRequestUrl,
  lookup,
  previewLines,
  type LookupResult,
  type RouteId,
} from '@/lib/playground';

const PREVIEW_LINES = 120;

type Copy = Dict['playground'];

type View =
  | { state: 'idle' }
  | { state: 'empty' }
  | { state: 'loading'; url: string }
  | { state: 'done'; url: string; result: LookupResult };

function isRoute(value: string): value is RouteId {
  return (ROUTE_IDS as string[]).includes(value);
}

function CopyButton({ text, copy }: { text: string; copy: Copy }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => { window.clearTimeout(timer.current); }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => { setCopied(false); }, 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Button type="button" variant="outline" size="sm" onClick={() => void handleCopy()} aria-live="polite">
      {copied ? copy.copied : copy.copy}
    </Button>
  );
}

function CopyRow({ label, value, copy }: { label: string; value: string; copy: Copy }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="label">{label}</span>
      <div className="flex items-start gap-2">
        <code className="block min-w-0 flex-1 rounded-lg border border-line bg-code px-3 py-2 font-mono text-[0.8125rem] break-all">
          {value}
        </code>
        <CopyButton text={value} copy={copy} />
      </div>
    </div>
  );
}

function messageFor(view: View, copy: Copy): string | null {
  if (view.state === 'idle') return copy.idle;
  if (view.state === 'empty') return copy.empty;
  if (view.state !== 'done') return null;
  switch (view.result.kind) {
    case 'not-found':
      return copy.notFound;
    case 'rate-limited':
      return copy.rateLimited;
    case 'failed':
      return copy.failed;
    case 'network-error':
      return copy.network;
    case 'ok':
      return null;
  }
}

function JsonView({ body, copy }: { body: string; copy: Copy }) {
  const [expanded, setExpanded] = useState(false);
  const preview = previewLines(body, PREVIEW_LINES);
  const text = expanded ? body : preview.text;

  return (
    <div className="flex flex-col gap-2">
      <pre className="max-h-[26rem] overflow-auto rounded-lg border border-line bg-code px-4 py-3 font-mono text-[0.8125rem] leading-relaxed">
        <code>{text}</code>
      </pre>
      {preview.hiddenLines > 0 && (
        <Button type="button" variant="ghost" size="sm" className="self-start" onClick={() => { setExpanded(!expanded); }}>
          {expanded ? copy.showLess : `${copy.showAll} (${preview.hiddenLines.toLocaleString()} ${copy.hiddenLines})`}
        </Button>
      )}
    </div>
  );
}

export default function Playground({ copy }: { copy: Copy }) {
  const [route, setRoute] = useState<RouteId>('v2');
  const [word, setWord] = useState('hello');
  const [view, setView] = useState<View>({ state: 'idle' });
  const requestId = useRef(0);
  const inputId = useId();
  const notesId = useId();

  const url = view.state === 'loading' || view.state === 'done' ? view.url : buildRequestUrl(route, word);

  async function run(nextRoute: RouteId, nextWord: string) {
    if (nextWord.trim() === '') {
      setView({ state: 'empty' });
      return;
    }
    const id = ++requestId.current;
    const requestUrl = buildRequestUrl(nextRoute, nextWord);
    setView({ state: 'loading', url: requestUrl });
    const result = await lookup(requestUrl, {
      fetch: (input) => fetch(input),
      now: () => performance.now(),
    });
    if (id === requestId.current) setView({ state: 'done', url: requestUrl, result });
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(route, word);
  }

  function pickExample(example: string) {
    setWord(example);
    void run(route, example);
  }

  const message = messageFor(view, copy);
  const result = view.state === 'done' ? view.result : null;

  return (
    <div className="flex flex-col gap-5">
      <Tabs value={route} onValueChange={(value) => { if (isRoute(value)) setRoute(value); }}>
        <span className="label">{copy.route}</span>
        <TabsList aria-label={copy.route}>
          {ROUTE_IDS.map((id) => (
            <TabsTrigger key={id} value={id}>
              {copy.routes[id]}
            </TabsTrigger>
          ))}
        </TabsList>
        {ROUTE_IDS.map((id) => (
          <TabsContent key={id} value={id} className="text-sm text-muted">
            {copy.routeHints[id]}
          </TabsContent>
        ))}
      </Tabs>

      <form className="flex flex-col gap-2" onSubmit={handleSubmit}>
        <label htmlFor={inputId} className="label">
          {copy.word}
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id={inputId}
            value={word}
            onChange={(event) => { setWord(event.target.value); }}
            placeholder={copy.placeholder}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            lang="en"
            aria-describedby={notesId}
          />
          <Button type="submit" disabled={view.state === 'loading'}>
            {view.state === 'loading' ? copy.loading : copy.submit}
          </Button>
        </div>
      </form>

      <div className="flex flex-col gap-2" id={notesId}>
        <span className="label">{copy.examples}</span>
        <ul className="flex flex-wrap gap-2" lang="en">
          {EXAMPLE_WORDS.map((example) => (
            <li key={example}>
              <button
                type="button"
                onClick={() => { pickExample(example); }}
                className="rounded-full border border-line bg-raised px-3 py-1 font-mono text-[0.8125rem] text-ink transition-colors hover:border-accent hover:text-accent-ink"
              >
                {example}
              </button>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted">{copy.examplesNote}</p>
      </div>

      <hr className="dotted" />

      <CopyRow label={copy.requestUrl} value={url} copy={copy} />
      <CopyRow label={copy.curl} value={buildCurl(url)} copy={copy} />

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3" aria-live="polite" aria-busy={view.state === 'loading'}>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="label">{copy.response}</span>
            {result && 'status' in result && (
              <span className="flex items-center gap-2 text-sm">
                <span className="text-muted">{copy.status}</span>
                <Badge variant={result.kind === 'ok' ? 'success' : 'warning'}>{result.status}</Badge>
              </span>
            )}
            {result && 'ms' in result && (
              <span className="flex items-center gap-2 text-sm">
                <span className="text-muted">{copy.time}</span>
                <Badge>{result.ms} ms</Badge>
              </span>
            )}
          </div>
          {message !== null && (
            <p
              className={
                result
                  ? 'rounded-lg border border-accent/40 bg-accent/5 px-4 py-3 text-sm'
                  : 'rounded-lg border border-dashed border-line px-4 py-3 text-sm text-muted'
              }
            >
              {message}
            </p>
          )}
          {view.state === 'loading' && (
            <p className="rounded-lg border border-dashed border-line px-4 py-3 text-sm text-muted">{copy.loading}</p>
          )}
        </div>
        {view.state === 'done' && view.result.kind === 'ok' && (
          <JsonView key={view.url} body={view.result.body} copy={copy} />
        )}
      </div>
    </div>
  );
}
