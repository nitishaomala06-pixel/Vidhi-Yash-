import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Heart, Feather, Lock } from 'lucide-react';
import {
  getWishes,
  submitWish,
  type GuestbookWish,
} from '../utils/supabase';

export function GuestbookSection() {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [wishes, setWishes] = useState<GuestbookWish[]>([]);
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState(false);

  async function loadWishes() {
    try {
      setLoadError(false);
      setWishes(await getWishes());
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadWishes();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!name.trim() || !message.trim() || sending) return;

    setSending(true);
    setError('');
    setSuccess('');

    try {
      await submitWish(name, message, isPrivate);

      setSuccess(
  isPrivate
    ? 'Thank you for your heartfelt wishes! Your message has been saved privately.'
    : 'Thank you for your beautiful wishes! Your blessings are now part of our forever.'
);

await loadWishes();

      setName('');
      setMessage('');
      setIsPrivate(false);
    } catch {
      setError('Unable to save your wish. Please try again.');
    } finally {
      setSending(false);
    }
  }

  return (
    <section
      id="guestbook"
      className="relative py-20 px-5 bg-[#FAF6EF]"
    >
      <div className="max-w-5xl mx-auto">

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <div className="font-serif italic text-5xl text-[#B8954D] mb-5">
            V & Y
          </div>

          <div className="w-24 h-px bg-[#C6A66B] mx-auto mb-6" />

          <p className="text-xs tracking-[0.3em] text-[#A17C3C] uppercase mb-4">
            Words That Stay Forever
          </p>

          <h2 className="font-serif text-4xl md:text-6xl text-[#4A0E1C]">
            Letters to Forever
          </h2>

          <p className="font-serif italic text-xl text-[#946522] mt-4">
            Your Words, Our Forever Memories.
          </p>

          <p className="max-w-2xl mx-auto mt-6 leading-relaxed text-[#655057]">
            As we begin this beautiful journey together,
            leave us a little love, a heartfelt blessing,
            or a memory that we can treasure for a lifetime.
          </p>
        </motion.div>

        <form
          onSubmit={handleSubmit}
          className="max-w-2xl mx-auto bg-[#FFFCF7] border border-[#D6BD88] p-6 md:p-10 shadow-sm"
        >
          <label
            htmlFor="guest-name"
            className="block text-xs tracking-widest text-[#4A0E1C] mb-3"
          >
            YOUR NAME / FAMILY NAME
          </label>

          <input
            id="guest-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            maxLength={100}
            required
            className="w-full border border-[#DCCBAA] bg-transparent p-4 mb-6 outline-none focus:border-[#946522]"
          />

          <label
            htmlFor="guest-message"
            className="block text-xs tracking-widest text-[#4A0E1C] mb-3"
          >
            YOUR WISHES & BLESSINGS
          </label>

          <textarea
            id="guest-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write something beautiful for Vidhi & Yash..."
            maxLength={2000}
            rows={5}
            required
            className="w-full border border-[#DCCBAA] bg-transparent p-4 outline-none focus:border-[#946522]"
          />

          <p className="text-right text-xs text-[#946522] mt-2">
            {message.length}/2000
          </p>

          <label className="flex items-center gap-3 my-6 text-sm text-[#655057] cursor-pointer">
            <input
              type="checkbox"
              checked={isPrivate}
              onChange={(e) => setIsPrivate(e.target.checked)}
              className="accent-[#4A0E1C]"
            />
            <Lock size={16} />
            Keep my message private
          </label>

          <p className="text-xs text-[#655057] mb-5">
            Private messages are visible only to authorised
            guestbook administrators. Public messages appear
            instantly.
          </p>

          <button
            type="submit"
            disabled={sending || !name.trim() || !message.trim()}
            className="w-full flex justify-center items-center gap-3 bg-[#4A0E1C] text-[#FFF9EF] py-4 tracking-wider hover:bg-[#68182D] transition-colors disabled:opacity-50"
          >
            <Feather size={18} />
            {sending ? 'Saving...' : 'Leave Your Blessings'}
          </button>

          {success && (
            <p role="status" className="mt-5 text-center text-green-700 text-sm">
              {success}
            </p>
          )}

          {error && (
            <p role="alert" className="mt-5 text-center text-red-700 text-sm">
              {error}
            </p>
          )}
        </form>

        <div className="text-center mt-16 mb-8">
          <Heart
            size={24}
            className="mx-auto text-[#B8954D] mb-4"
          />

          <h3 className="font-serif text-3xl text-[#4A0E1C]">
            A Little Love From Our Loved Ones
          </h3>

          <p className="text-sm text-[#946522] mt-3">
            Every blessing is a beautiful part of our story.
          </p>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadWishes();
            }}
            className="mt-4 text-sm underline text-[#946522]"
          >
            Refresh wishes
          </button>
        </div>

        {loading ? (
          <p className="text-center text-[#946522]">
            Loading beautiful wishes...
          </p>
        ) : loadError ? (
          <p className="text-center text-[#946522]">
            Wishes could not be loaded. Please refresh.
          </p>
        ) : wishes.length === 0 ? (
          <p className="text-center font-serif italic text-[#946522]">
            Be the first to leave a beautiful blessing.
          </p>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {wishes.map((wish) => (
              <motion.article
                key={wish.id}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-[#FFFCF7] border border-[#D6BD88] p-7"
              >
                <div className="font-serif text-5xl text-[#B8954D]">
                  ❝
                </div>

                <p className="font-serif italic leading-relaxed text-[#655057] whitespace-pre-wrap break-words">
                  {wish.message}
                </p>

                <div className="border-t border-[#E4D5B8] mt-6 pt-4">
                  <p className="font-serif text-lg text-[#4A0E1C] break-words">
                    — {wish.guest_name}
                  </p>

                  <p className="text-xs text-[#946522] mt-2">
                    With love & blessings
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        <p className="text-center font-serif italic text-[#946522] mt-12">
          Some words are written for a moment.
          Some are treasured forever.
        </p>
      </div>
    </section>
  );
}
