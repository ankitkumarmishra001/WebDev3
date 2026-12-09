import { useParams } from 'react-router-dom';
import Products from './Products';

const CategoryProducts = () => {
  const { slug } = useParams();
  return <Products fixedCategorySlug={slug} />;
};

export default CategoryProducts;
