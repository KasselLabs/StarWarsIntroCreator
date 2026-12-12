import React, { useRef, useState } from 'react';
import PropTypes from 'prop-types';
import uploadCustomImage from './uploadCustomImage';
import getURLFromFile from '../util/getURLFromFile';
import ImageAdjustmentModal from '../ImageAdjustmentModal/ImageAdjustmentModal';

const ImageUploadButton = ({ onChange }) => {
  const fileInputRef = useRef();
  const [imageToCrop, setImageToCrop] = useState(null);

  return (
    <>
      <button
        type="button"
        onClick={() => fileInputRef.current.click()}
      >
        Upload Image
      </button>
      <input
        ref={fileInputRef}
        hidden
        type="file"
        accept=".png,.jpg,.jpeg"
        onChange={async (event) => {
          const file = event.target.files[0];
          if (!file) {
            fileInputRef.current.value = null;
            return;
          }

          const newImage = await getURLFromFile(file);
          setImageToCrop(newImage);
          fileInputRef.current.value = null;
        }}
      />
      <ImageAdjustmentModal
        image={imageToCrop}
        open={Boolean(imageToCrop)}
        onClose={() => setImageToCrop(null)}
        onChange={async (adjustedImage) => {
          const imageURL = await uploadCustomImage(adjustedImage);
          onChange(imageURL);
        }}
      />
    </>
  );
};

ImageUploadButton.propTypes = { onChange: PropTypes.func.isRequired };

export default ImageUploadButton;
