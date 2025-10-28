import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { API } from '../../utils/api';
import ThreeRobot from '../../components/ThreeRobot';

export default function ProductPage() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState('');

  useEffect(() => {
    API.get(`/products/${slug}`).then((res) => {
      setProduct(res.data);
      if (res.data.images.length) setSelectedImage(res.data.images[0]);
    });
  }, [slug]);

  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    cart.push({ ...product, quantity: 1 });
    localStorage.setItem('cart', JSON.stringify(cart));
    alert('Added to cart!');
  };

  if (!product) return <p className="p-8">Loading...</p>;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Hero + 3D Viewer */}
      <div className="flex flex-col md:flex-row gap-8">
        <div className="md:w-1/2 bg-gray-100 p-4 rounded">
          {product.glbModelUrl ? (
            <ThreeRobot modelUrl={product.glbModelUrl} />
          ) : (
            <img
              src={selectedImage}
              alt={product.name}
              className="w-full h-auto rounded"
            />
          )}
          {/* Preview Thumbnails */}
          <div className="flex gap-2 mt-4 overflow-x-auto">
            {product.images.map((img, idx) => (
              <img
                key={idx}
                src={img}
                alt={`Preview ${idx}`}
                className={`w-20 h-20 object-cover rounded cursor-pointer border ${
                  selectedImage === img ? 'border-blue-500' : 'border-gray-300'
                }`}
                onClick={() => setSelectedImage(img)}
              />
            ))}
          </div>
        </div>

        {/* Model Details */}
        <div className="md:w-1/2 flex flex-col gap-4">
          <h1 className="text-3xl font-bold">{product.name}</h1>
          <p className="text-2xl text-green-600">${product.price}</p>
          <button
            onClick={addToCart}
            className="bg-blue-500 text-white px-6 py-2 rounded mt-2 hover:bg-blue-600"
          >
            Add to Cart
          </button>

          {/* Specifications */}
          <div className="mt-6">
            <h2 className="font-bold text-xl mb-2">Specifications:</h2>
            <ul className="list-disc list-inside">
              <li>
                <strong>File Formats:</strong>{' '}
                {product.fileFormats?.join(', ') || '.glb'}
              </li>
              <li>
                <strong>Polygon Count:</strong> {product.polygonCount || '10,000'}
              </li>
              <li>
                <strong>Rigged:</strong> {product.rigged ? 'Yes' : 'No'}
              </li>
            </ul>
          </div>

          {/* Description */}
          <div className="mt-6">
            <h2 className="font-bold text-xl mb-2">Description:</h2>
            <p>{product.description}</p>
          </div>

          {/* Related Models */}
          <div className="mt-6">
            <h2 className="font-bold text-xl mb-2">Related Models:</h2>
            <div className="flex gap-2 overflow-x-auto">
              {product.related?.map((r, idx) => (
                <img
                  key={idx}
                  src={r}
                  alt="Related"
                  className="w-32 h-32 object-cover rounded cursor-pointer"
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-4">User Reviews</h2>
        {product.reviews && product.reviews.length ? (
          product.reviews.map((rev, idx) => (
            <div key={idx} className="border p-4 rounded mb-2">
              <p>
                <strong>{rev.user}</strong> - {rev.rating}/5
              </p>
              <p>{rev.comment}</p>
            </div>
          ))
        ) : (
          <p>No reviews yet.</p>
        )}
      </div>
    </div>
  );
}
