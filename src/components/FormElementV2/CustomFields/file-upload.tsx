import { useFormContext } from "react-hook-form";

import { RHFUpload } from "../../hook-form/rhf-upload";

import type { RHFUploadProps } from "../../hook-form/rhf-upload";

export const FileUploadSingle = ({ ...props }: RHFUploadProps) => {
  const { setValue } = useFormContext();
  return (
    <RHFUpload
      thumbnail
      {...props}
      multiple={false}
      onDelete={() => setValue(props.name, null, { shouldValidate: true })}
    />
  );
};

export const FileUploadMultiple = ({ hidePreview = false, ...props }: RHFUploadProps) => {
  const { setValue, watch } = useFormContext();
  const values = watch();
  return (
    <RHFUpload
      multiple
      thumbnail
      hidePreview={hidePreview}
      {...props}
      onRemove={(inputFile) =>
        setValue(
          props.name,
          values?.[props.name]?.filter?.((file: any) => {
            if (typeof file === 'string' && typeof inputFile === 'string') {
              return file !== inputFile;
            }
            if (file instanceof File && inputFile instanceof File) {
              return file.name !== inputFile.name || file.size !== inputFile.size;
            }
            if (file?.path && inputFile?.path) {
              return file.path !== inputFile.path;
            }
            return true;
          }),
          { shouldValidate: true }
        )
      }

      onRemoveAll={() =>
        setValue(props.name, [], { shouldValidate: true })
      }
    />
  );
}
