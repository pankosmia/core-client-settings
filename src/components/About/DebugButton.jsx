import { Button, Switch, Typography } from "@mui/material";
import { doI18n } from "pankosmia-lib/i18n";
import {
  debugContext,
  i18nContext,
  PanBasicDialog,
  PanDialogActionsArray,
} from "pankosmia-rcl";
import { useContext, useState } from "react";
import { postEmpty } from "pankosmia-lib/http";
import { enqueueSnackbar } from "notistack";

export function DebugButton() {
  const { debugRef } = useContext(debugContext);
  const { i18nRef } = useContext(i18nContext);
  const [open, setOpen] = useState(false);

  const toggleDebug = async () => {
    const DebugState = await postEmpty(
      `/api/debug/${debugRef.current ? "disable" : "enable"}`,
    );
    if (!DebugState.ok) {
      const error =
        typeof DebugState.error === "string"
          ? DebugState.error
          : JSON.stringify(DebugState.error);

      enqueueSnackbar(
        `${doI18n("pages:core-client-settings:errorGet", i18nRef.current)} /api/debug (${DebugState.status}): ${error}`,
        { variant: "error" },
      );
    }
  };

  return (
    <>
      <Button
        variant="text"
        onClick={() => {
          if (debugRef.current) {
            toggleDebug();
          } else {
            setOpen(true);
          }
        }}
        sx={{
          gap: 2,
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          width: "fit-content",
          minWidth: 0,
          padding: 0,
          color: "inherit",
          textTransform: "none",
          justifyContent: "flex-start",
        }}
      >
        <Switch
          edge="end"
          onChange={() => {
            if (debugRef.current) {
              toggleDebug();
            } else {
              setOpen(true);
            }
          }}
          checked={debugRef.current}
        />

        <Typography color="inherit">
          {doI18n("pages:core-settings:debugModeEnable", i18nRef.current)}
        </Typography>
      </Button>

      <PanBasicDialog
        titleLabel={doI18n(
          "pages:core-settings:SwitchToDebug",
          i18nRef.current,
        )}
        actionsButtonArray={PanDialogActionsArray({
          actionLabel: doI18n("components:header:accept", i18nRef.current),
          closeFn: () => setOpen(false),
          closeLabel: doI18n("library:pankosmia-rcl:cancel", i18nRef.current),
          actionFn: () => toggleDebug(),
        })}
        isOpen={open}
        closeFn={() => setOpen(false)}
      >
        <Typography>
          {doI18n("pages:core-settings:SureToDebug", i18nRef.current)}
        </Typography>
      </PanBasicDialog>
    </>
  );
}
