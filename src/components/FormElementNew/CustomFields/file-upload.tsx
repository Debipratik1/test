import { useFormContext } from "react-hook-form";
import { RHFUpload } from "../../hook-form/rhf-upload";
import type { RHFUploadProps } from "../../hook-form/rhf-upload";
import config from "src/lib";

export const FileUploadSingle = ({ ...props }: RHFUploadProps) => {
  const { setValue, watch } = useFormContext();
  const value = watch(props.name);

  let mappedValue: any = null;
  if (typeof value === "string") {
    mappedValue = { path: value, preview: `${config?.cdnUrl}${value}` };
  } else if (value instanceof File) {
    mappedValue = value;
  } else if (value?.path) {
    mappedValue = value;
  }

  return (
    <RHFUpload
      thumbnail
      {...props}
      multiple={false}
      value={mappedValue}
      onDelete={() => setValue(props.name, null, { shouldValidate: true })}
    />
  );
};


export const FileUploadMultiple = ({ ...props }: RHFUploadProps) => {
  const { setValue, watch } = useFormContext();
  const values = watch(props.name) || [];
  const mappedValues = values.map((file: any) => {
    if (typeof file === "string") {
      return { path: file, preview: `${config?.cdnUrl}${file}` };
    }
    if (file instanceof File) {
      return file;
    }
    return file;
  });

  return (
    <RHFUpload
      multiple
      thumbnail
      {...props}
      value={mappedValues}
      onRemove={(inputFile: any) => {
        const newValues = values.filter((file: any) => {
          if (typeof file === "string" && inputFile?.path) {
            return file !== inputFile.path;
          }
          if (file instanceof File && inputFile instanceof File) {
            return file.name !== inputFile.name || file.size !== inputFile.size;
          }
          if (file?.path && inputFile?.path) {
            return file.path !== inputFile.path;
          }
          return true;
        });
        setValue(props.name, newValues, { shouldValidate: true });
      }}
      onRemoveAll={() => setValue(props.name, [], { shouldValidate: true })}
    />
  );
};






