import { Box, FormControlLabel, Stack, Switch, TextField } from "@mui/material";
import { LoadingButton } from "@mui/lab";
import React, { useEffect, useState } from "react";
import { FormFieldOptions } from "./FormFieldOptions";
import MenuItem from "@mui/material/MenuItem";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import { useParams } from "next/navigation";
import { useSnackbar } from "notistack";
import useHandleError from "src/hooks/useHandleError";
import { useUser } from "src/contexts/user-context";
import { FormElementTypes } from "src/components/FormElementV2/types/FormElementTypes";
import { formFieldService } from "src/request";
import SideDrawer from "src/components/SideDrawer";

// ----------------------------------------------------------------------

type Props = {
  open: boolean;
  onSubmit: VoidFunction;
  onClose: VoidFunction;
  serviceCategory: object;
  data?: FormField & { _id: string };
};

export default function FormFieldAddForm({ data, open, onClose, onSubmit, serviceCategory }: Props) {
  const { enqueueSnackbar } = useSnackbar();
  const handleError = useHandleError();
  const { user } = useUser();
  const params = useParams();

  const initialFieldState = {
    type: FormElementTypes.FLD_TYPE_TEXT,
    label: "",
    helpText: "",
    placeholder: "",
    required: false,
    options: [
      { value: "", label: "", default: true },
      { value: "", label: "", default: true },
    ],
  };

  const [field, setField] = useState(initialFieldState);

  useEffect(() => {
    if (open) {
      if (data) {
        setField(data);
      } else {
        setField(initialFieldState);
      }
    }
  }, [open, data]);

  const handleSubmit = async () => {
    if (!field.label) {
      enqueueSnackbar("Label is required", { variant: "error" });
      return;
    }

    if (!field.type) {
      enqueueSnackbar("Type is required", { variant: "error" });
      return;
    }

    if (
      field.type === FormElementTypes.FLD_TYPE_OPTION ||
      field.type === FormElementTypes.FLD_TYPE_OPTION_MULTI
    ) {
      const invalidOption = field.options.some((o) => !o.label || !o.value);
      if (invalidOption) {
        enqueueSnackbar("Please fill all the options", { variant: "error" });
        return;
      }
    }

    try {
      const payload = {
        ...field,
        options:
          field.type === FormElementTypes.FLD_TYPE_OPTION ||
          field.type === FormElementTypes.FLD_TYPE_OPTION_MULTI
            ? field.options
            : [],
        serviceCategory: serviceCategory,
        module: "serviceCategory",
      };

      if (data) {
        await formFieldService.patch(data._id, payload);
        enqueueSnackbar("Edited successfully", { variant: "success" });
      } else {
        await formFieldService.create(payload);
        enqueueSnackbar("Added successfully", { variant: "success" });
      }

      onClose();
      onSubmit();
    } catch (err: any) {
      handleError()(err);
    }
  };

  const handleClose = () => {
    setField(initialFieldState);
    onClose();
  };

  return (
    <SideDrawer title={data ? "Edit Field" : "Add Field"} open={open} onClose={handleClose} width={320}>
      <Box width="100%" py={2}>
        <Stack gap={2}>
          <TextField
            label="Label"
            variant="outlined"
            required
            autoFocus
            fullWidth
            value={field.label}
            onChange={(e) => setField((prev) => ({ ...prev, label: e.target.value }))}
          />

          <TextField
            label="Type"
            variant="outlined"
            select
            required
            fullWidth
            value={field.type}
            onChange={(e) => setField((prev) => ({ ...prev, type: e.target.value }))}
          >
            {FormFieldOptions.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Placeholder"
            variant="outlined"
            fullWidth
            value={field.placeholder}
            onChange={(e) => setField((prev) => ({ ...prev, placeholder: e.target.value }))}
          />

          <TextField
            label="Helper Text"
            variant="outlined"
            fullWidth
            value={field.helpText}
            onChange={(e) => setField((prev) => ({ ...prev, helpText: e.target.value }))}
          />

          <TextField
            label="Required"
            variant="outlined"
            select
            fullWidth
            value={field.required}
            onChange={(e) => setField((prev) => ({ ...prev, required: e.target.value === "true" }))}
          >
            <MenuItem value="true">True</MenuItem>
            <MenuItem value="false">False</MenuItem>
          </TextField>

          {(field.type === FormElementTypes.FLD_TYPE_OPTION || field.type === FormElementTypes.FLD_TYPE_OPTION_MULTI) && (
            <Box>
              <Typography variant="caption">Options</Typography>
              {field.options.map((opt, index) => (
                <Box
                  key={`option-${index}`}
                  sx={{
                    p: 1,
                    borderStyle: "dashed",
                    borderColor: "text.secondary",
                    borderRadius: 1,
                    mb: 1,
                  }}
                >
                  <TextField
                    label="Label"
                    fullWidth
                    margin="dense"
                    value={opt.label}
                    onChange={(e) => {
                      const options = [...field.options];
                      options[index].label = e.target.value;
                      setField((prev) => ({ ...prev, options }));
                    }}
                  />
                  <TextField
                    label="Value"
                    fullWidth
                    margin="dense"
                    value={opt.value}
                    onChange={(e) => {
                      const options = [...field.options];
                      options[index].value = e.target.value;
                      setField((prev) => ({ ...prev, options }));
                    }}
                  />
                  <Box sx={{ display: "flex", justifyContent: "space-between", mt: 1 }}>
                    <FormControlLabel control={<Switch />} label="Default" labelPlacement="start" />
                    <Button
                      color="error"
                      size="small"
                      disabled={field.options.length <= 2}
                      onClick={() => {
                        const options = [...field.options];
                        options.splice(index, 1);
                        setField((prev) => ({ ...prev, options }));
                      }}
                    >
                      Delete
                    </Button>
                  </Box>
                </Box>
              ))}
              <Box sx={{ display: "flex", justifyContent: "end" }}>
                <Button
                  color="info"
                  size="small"
                  onClick={() =>
                    setField((prev) => ({
                      ...prev,
                      options: [...prev.options, { label: "", value: "", default: true }],
                    }))
                  }
                >
                  Add Option
                </Button>
              </Box>
            </Box>
          )}
        </Stack>

        <Box mt={2}>
          <LoadingButton fullWidth variant="contained" size="large" onClick={handleSubmit}>
            {data ? "Save" : "Create"}
          </LoadingButton>
        </Box>
      </Box>
    </SideDrawer>
  );
}
