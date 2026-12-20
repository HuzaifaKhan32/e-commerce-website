import React from 'react';

const ProductSkeleton: React.FC = () => {
  return (
    <div className="flex flex-col gap-gutter-sm animate-pulse">
      <div className="aspect-[3/4] w-full rounded-md bg-light-surface-container-high" />
      <div className="flex gap-gutter-xs">
        <div className="h-4 w-20 rounded-xs bg-light-surface-container-high" />
        <div className="h-4 w-16 rounded-xs bg-light-surface-container" />
      </div>
      <div className="h-3.5 w-24 rounded-xs bg-light-surface-container-high" />
      <div className="h-4 w-full rounded-xs bg-light-surface-container-high" />
      <div className="h-4 w-2/3 rounded-xs bg-light-surface-container" />
      <div className="h-5 w-16 rounded-xs bg-light-surface-container-high mt-1" />
    </div>
  );
};

export default ProductSkeleton;
