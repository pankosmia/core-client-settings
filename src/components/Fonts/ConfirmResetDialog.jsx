import { useContext } from "react";
import PropTypes from "prop-types";
import { Typography } from "@mui/material";
import { doI18n } from "pankosmia-lib/i18n";
import {
  i18nContext as I18nContext,
  PanBasicDialog,
  PanDialogActionsArray,
} from "pankosmia-rcl";

/** Confirmation before a reset. Backdrop / Escape / Cancel close without resetting. */
export default function ConfirmResetDialog({
  isOpen,
  onClose,
  onConfirm,
  titleKey,
  descriptionKey,
  resetKey,
  fontFamily = "",
}) {
  const { i18nRef } = useContext(I18nContext);
  const t = (key) =>
    doI18n(`pages:core-settings:${key}`, i18nRef.current).replace(
      "{fontFamily}",
      fontFamily,
    );

  return (
    <PanBasicDialog
      titleLabel={t(titleKey)}
      actionsButtonArray={PanDialogActionsArray({
        actionLabel: t(resetKey),
        closeFn: onClose,
        closeLabel: t("reset_cancel"),
        actionFn: () => {
          onConfirm();
          onClose();
        },
      })}
      isOpen={isOpen}
      closeFn={onClose}
    >
      <Typography>{t(descriptionKey)}</Typography>
    </PanBasicDialog>
  );
}

ConfirmResetDialog.propTypes = {
  /** Is the dialog visible? */
  isOpen: PropTypes.bool.isRequired,
  /** Close without resetting */
  onClose: PropTypes.func.isRequired,
  /** Do the reset */
  onConfirm: PropTypes.func.isRequired,
  /** i18n key (after "pages:core-settings:") for the title */
  titleKey: PropTypes.string.isRequired,
  /** i18n key (after "pages:core-settings:") for the description */
  descriptionKey: PropTypes.string.isRequired,
  /** i18n key (after "pages:core-settings:") for the reset */
  resetKey: PropTypes.string.isRequired,
  /** Replaces {{fontFamily}} in the title and description */
  fontFamily: PropTypes.string,
};
