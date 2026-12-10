'use client'

import { useState } from 'react';
import type { FormEvent } from 'react';

interface ReviewFormProps {
  productId: number;
  orderItemId: number;
  onReviewSubmitted: () => Promise<void>;
}

export default function ReviewForm({ productId, orderItemId, onReviewSubmitted }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      setError("Rating tidak boleh kosong.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setSubmitted(false);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, orderItemId, rating, comment }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Gagal mengirim ulasan.');
      }

      // Panggil server action untuk revalidasi
      await onReviewSubmitted();
      setComment('');
      setRating(0);
      setSubmitted(true);

    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="card mt-8">
      <h2 className="text-2xl font-bold mb-4">Tulis Ulasan Anda</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className="rounded-md bg-red-100 p-3 text-red-800" role="alert">{error}</p>}
        {submitted && <p className="text-sm text-green-800" role="status">Ulasan Anda berhasil dikirim.</p>}
        <div>
          <p id="rating-label" className="mb-2 block font-medium">Rating Anda</p>
          <div className="flex items-center gap-1" role="group" aria-labelledby="rating-label">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className="min-h-11 min-w-11 rounded-md text-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800"
                style={{ color: star <= (hoverRating || rating) ? '#a85d00' : '#6b7280' }}
                aria-label={`Beri rating ${star} dari 5`}
                aria-pressed={rating === star}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
              >
                <span aria-hidden="true">&#9733;</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <label htmlFor="comment" className="block font-medium mb-2">Komentar Anda</label>
          <textarea
            id="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            required
            minLength={10}
            rows={4}
            className="input-field w-full"
            placeholder="Bagaimana kualitas produk ini menurut Anda?"
          />
        </div>
        <button type="submit" className="btn" disabled={isLoading} aria-live="polite">
          {isLoading ? 'Mengirim...' : 'Kirim Ulasan'}
        </button>
      </form>
    </div>
  );
}