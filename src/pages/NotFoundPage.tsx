import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="pt-[104px] min-h-[70vh] flex items-center justify-center">
      <div className="text-center px-4">
        <p className="text-8xl mb-4">🎈</p>
        <h1 className="text-5xl font-black text-gray-900 font-display mb-3">Oops!</h1>
        <p className="text-xl text-gray-600 mb-2">Looks like this page floated away.</p>
        <p className="text-gray-400 mb-8">The page you're looking for doesn't exist or was moved.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-primary">Back to Home</Link>
          <Link to="/shop" className="btn-outline">Browse Products</Link>
        </div>
      </div>
    </div>
  );
}
