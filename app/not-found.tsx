import Link from 'next/link';
import { FiArrowRight, FiShoppingBag } from 'react-icons/fi';

export default function NotFound() {
  return (
    <div className="min-h-[65vh] flex items-center justify-center px-4 py-20">
      <div className="max-w-md w-full bg-white rounded-3xl p-10 text-center shadow-soft border border-taupe/10 animate-fade-in">
        <div className="size-16 bg-ivory rounded-2xl flex items-center justify-center text-primary mx-auto mb-6">
          <FiShoppingBag className="text-3xl" />
        </div>
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary mb-2">404</p>
        <h1 className="font-serif text-3xl font-bold text-secondary mb-4">Page Not Found</h1>
        <p className="text-grey text-sm leading-relaxed mb-8">
          The piece or page you are looking for could not be found. Explore our handcrafted collection instead.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/shop"
            className="flex-1 bg-primary hover:bg-secondary text-white font-bold py-3.5 px-6 rounded-xl transition-all text-xs uppercase tracking-widest flex items-center justify-center gap-2"
          >
            Browse Shop <FiArrowRight />
          </Link>
          <Link
            href="/"
            className="flex-1 bg-white border border-taupe/30 hover:border-secondary text-secondary font-bold py-3.5 px-6 rounded-xl transition-all text-xs uppercase tracking-widest flex items-center justify-center"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
