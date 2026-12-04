import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Heart,
  Sparkles,
  ArrowRight,
  BarChart3,
} from 'lucide-react';

const env = (import.meta as ImportMeta & {
  env: Record<string, string | undefined>;
}).env;

const URL = env.VITE_SUPABASE_URL;
const KEY = env.VITE_SUPABASE_PUBLISHABLE_KEY;

const QUESTIONS = [
  'Who takes longer to get ready?',
  'Who is the bigger foodie?',
  'Who is more romantic?',
  'Who says sorry first?',
  'Who is the better dancer?',
  'Who plans the best surprises?',
  'Who is more talkative?',
  'Who loves travelling more?',
  'Who is more likely to win an argument?',
  'Who is more excited about the wedding?',
];

const OPTIONS = ['Vidhi', 'Yash', 'Both'] as const;

type Answer = typeof OPTIONS[number];

type Result = {
  question_id: number;
  answer: Answer;
  total: number;
};

function getVoterId() {
  const key = 'vidhi_yash_poll_voter';
  const existing = localStorage.getItem(key);

  if (existing) return existing;

  const id = crypto.randomUUID();
  localStorage.setItem(key, id);

  return id;
}

async function request(
  path: string,
  options: RequestInit = {}
) {
  if (!URL || !KEY) {
    throw new Error('Configuration missing');
  }

  const response = await fetch(
    `${URL.replace(/\/+$/, '')}/rest/v1/${path}`,
    {
      ...options,
      headers: {
        apikey: KEY,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    }
  );

  if (!response.ok) {
    throw new Error('Request failed');
  }

  return response;
}

export function CoupleQuizSection() {
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [selected, setSelected] = useState<Answer | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  const [finished, setFinished] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const current = answers.length;

  async function loadResults() {
    const response = await request(
      'rpc/get_couple_vote_results',
      {
        method: 'POST',
        body: '{}',
      }
    );

    setResults(await response.json());
    setFinished(true);
  }

  async function viewResults() {
    setBusy(true);
    setError('');

    try {
      await loadResults();
    } catch {
      setError('Unable to load results. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function nextQuestion() {
    if (!selected || busy) return;

    const updated = [...answers, selected];

    if (updated.length < QUESTIONS.length) {
      setAnswers(updated);
      setSelected(null);
      return;
    }

    setBusy(true);
    setError('');

    try {
      const voterId = getVoterId();

      await request(
        'couple_votes?on_conflict=voter_id,question_id',
        {
          method: 'POST',
          headers: {
            Prefer: 'resolution=ignore-duplicates,return=minimal',
          },
          body: JSON.stringify(
            updated.map((answer, index) => ({
              voter_id: voterId,
              question_id: index + 1,
              answer,
            }))
          ),
        }
      );

      localStorage.setItem(
        'vidhi_yash_poll_completed',
        'true'
      );

      await loadResults();

      setAnswers(updated);
      setSelected(null);

    } catch {
      setError(
        'Unable to complete the request. Please try again.'
      );
    } finally {
      setBusy(false);
    }
  }

  function beginQuiz() {
    if (
      localStorage.getItem(
        'vidhi_yash_poll_completed'
      ) === 'true'
    ) {
      void viewResults();
      return;
    }

    setStarted(true);
  }

  return (
    <section
      id="couple-quiz"
      className="relative py-20 px-5 bg-[#FAF6EF]"
    >
      <div className="max-w-3xl mx-auto">

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <Heart
            size={32}
            className="mx-auto text-[#B8954D] mb-5"
          />

          <p className="text-xs tracking-[0.3em] text-[#A17C3C] uppercase mb-4">
            The Wedding Edition · 2027
          </p>

          <h2 className="font-serif text-4xl md:text-6xl text-[#4A0E1C]">
            The Vidhi & Yash Verdict
          </h2>

          <p className="font-serif italic text-xl text-[#946522] mt-5">
            Two hearts. Ten questions. Endless laughter.
          </p>

          <div className="w-24 h-px bg-[#C6A66B] mx-auto mt-6" />
        </motion.div>

        <div className="bg-[#FFFCF7] border border-[#D6BD88] p-6 md:p-10 shadow-sm">

          {!started && !finished && (
            <div className="text-center">

              <div className="flex justify-center items-center gap-6 mb-8">

                <div>
                  <div className="w-24 h-24 md:w-32 md:h-32 rounded-full border border-[#B8954D] bg-[#F0E4D0] flex items-center justify-center">
                    <span className="font-serif italic text-5xl text-[#4A0E1C]">
                      V
                    </span>
                  </div>

                  <h3 className="font-serif text-2xl text-[#4A0E1C] mt-3">
                    Vidhi
                  </h3>

                  <p className="text-xs text-[#946522]">
                    The Bride
                  </p>
                </div>

                <span className="font-serif text-3xl text-[#B8954D]">
                  &
                </span>

                <div>
                  <div className="w-24 h-24 md:w-32 md:h-32 rounded-full border border-[#B8954D] bg-[#F0E4D0] flex items-center justify-center">
                    <span className="font-serif italic text-5xl text-[#4A0E1C]">
                      Y
                    </span>
                  </div>

                  <h3 className="font-serif text-2xl text-[#4A0E1C] mt-3">
                    Yash
                  </h3>

                  <p className="text-xs text-[#946522]">
                    The Groom
                  </p>
                </div>

              </div>

              <p className="text-[#655057] leading-relaxed mb-8">
                Think you know our favourite couple?
                Cast your votes and discover what
                everyone thinks about these two!
              </p>

              <button
                onClick={beginQuiz}
                disabled={busy}
                className="w-full bg-[#4A0E1C] text-[#FFF9EF] py-4 flex justify-center items-center gap-3 hover:bg-[#68182D] transition-colors disabled:opacity-50"
              >
                <Sparkles size={18} />
                Let the Fun Begin
                <ArrowRight size={18} />
              </button>

              <button
                onClick={viewResults}
                disabled={busy}
                className="mt-5 text-[#946522] text-sm underline"
              >
                View Guest Voting Results
              </button>

              <p className="text-xs text-[#946522] mt-5">
                No right answers. No wrong answers.
                Just love & laughter.
              </p>
            </div>
          )}

          {started && !finished && current < QUESTIONS.length && (
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <div className="flex justify-between text-xs text-[#946522] mb-3">
                <span>
                  QUESTION {current + 1} / 10
                </span>

                <span>
                  {current * 10}% completed
                </span>
              </div>

              <div className="h-1.5 bg-[#E8DDC8] rounded-full mb-10">
                <motion.div
                  animate={{
                    width: `${current * 10}%`,
                  }}
                  className="h-full bg-[#B8954D] rounded-full"
                />
              </div>

              <h3 className="font-serif text-2xl md:text-4xl text-center text-[#4A0E1C] mb-8">
                {QUESTIONS[current]}
              </h3>

              <div className="space-y-4">
                {OPTIONS.map((option) => (
                  <button
                    key={option}
                    disabled={busy}
                    onClick={() => setSelected(option)}
                    className={`w-full border p-4 text-left transition-all ${
                      selected === option
                        ? 'border-[#B8954D] bg-[#EAD9B9]'
                        : 'border-[#D6BD88] bg-[#FFFCF7]'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-serif text-xl text-[#4A0E1C]">
                        {option === 'Both'
                          ? 'Both of them'
                          : option}
                      </span>

                      <Heart
                        size={20}
                        className={
                          selected === option
                            ? 'text-[#4A0E1C] fill-[#4A0E1C]'
                            : 'text-[#B8954D]'
                        }
                      />
                    </div>
                  </button>
                ))}
              </div>

              <button
                disabled={!selected || busy}
                onClick={nextQuestion}
                className="w-full mt-8 bg-[#4A0E1C] text-[#FFF9EF] py-4 flex justify-center items-center gap-3 disabled:opacity-40"
              >
                {busy
                  ? 'Saving your votes...'
                  : current === 9
                  ? 'Reveal the Verdict'
                  : 'Cast Vote & Continue'}

                <ArrowRight size={18} />
              </button>
            </motion.div>
          )}

          {finished && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="text-center mb-10">
                <Sparkles
                  size={36}
                  className="mx-auto text-[#B8954D] mb-4"
                />

                <h3 className="font-serif text-4xl text-[#4A0E1C]">
                  The Verdict Is In!
                </h3>

                <p className="font-serif italic text-[#946522] mt-4">
                  A little mischief, a little madness
                  and a whole lot of love.
                </p>
              </div>

              <div className="space-y-8">

                {QUESTIONS.map((question, index) => {
                  const rows = results.filter(
                    (r) => r.question_id === index + 1
                  );

                  const total = rows.reduce(
                    (sum, r) => sum + Number(r.total),
                    0
                  );

                  return (
                    <div
                      key={index}
                      className="border-b border-[#E4D5B8] pb-6"
                    >
                      <h4 className="font-serif text-xl text-[#4A0E1C] mb-4">
                        {index + 1}. {question}
                      </h4>

                      {OPTIONS.map((option) => {
                        const count = Number(
                          rows.find(
                            (r) => r.answer === option
                          )?.total || 0
                        );

                        const percent = total
                          ? Math.round(count / total * 100)
                          : 0;

                        return (
                          <div key={option} className="mb-3">

                            <div className="flex justify-between text-sm text-[#655057] mb-2">
                              <span>
                                {option === 'Both'
                                  ? 'Both of them'
                                  : option}
                              </span>

                              <span>{percent}%</span>
                            </div>

                            <div className="h-2.5 bg-[#E8DDC8] rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{
                                  width: `${percent}%`,
                                }}
                                transition={{
                                  duration: 0.8,
                                }}
                                className={`h-full rounded-full ${
                                  option === 'Vidhi'
                                    ? 'bg-[#A65D72]'
                                    : option === 'Yash'
                                    ? 'bg-[#651C30]'
                                    : 'bg-[#B8954D]'
                                }`}
                              />
                            </div>

                          </div>
                        );
                      })}

                      <p className="text-xs text-[#946522] mt-3">
                        {total} votes
                      </p>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={viewResults}
                disabled={busy}
                className="w-full mt-8 border border-[#B8954D] text-[#4A0E1C] py-4 flex items-center justify-center gap-3"
              >
                <BarChart3 size={18} />
                {busy ? 'Refreshing...' : 'Refresh Live Results'}
              </button>

              <p className="text-center font-serif italic text-[#946522] mt-8">
                Thank you for being a beautiful part
                of our forever.
              </p>
            </motion.div>
          )}

          {error && (
            <p
              role="alert"
              className="text-center text-red-700 text-sm mt-5"
            >
              {error}
            </p>
          )}

        </div>

        <p className="text-center text-xs tracking-[0.2em] text-[#A17C3C] mt-8">
          VIDHI & YASH · 16–17 JANUARY 2027
        </p>

      </div>
    </section>
  );
}
