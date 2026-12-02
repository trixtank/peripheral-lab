import { useEffect, useRef, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Icon } from "@astryxdesign/core/Icon";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { Selector } from "@astryxdesign/core/Selector";
import { HStack, StackItem, VStack } from "@astryxdesign/core/Stack";
import { Camera, RefreshCw, VideoOff } from "lucide-react";
import { AccessBanner, TestPage } from "../components/TestPage.jsx";
import { testHeading } from "../i18n.js";
import { accessStatusFromError, deviceOptions } from "../lib/media.js";

const STATUS_TONE = { waiting: "neutral", requesting: "working", live: "ok", denied: "bad", unavailable: "bad" };
const PREFERRED_VIDEO = { width: { ideal: 1280 }, height: { ideal: 720 } };

export function WebcamTest({ devices, refreshDevices, t }) {
  const [selected, setSelected] = useState("");
  const [statusKey, setStatusKey] = useState("waiting");
  const [settings, setSettings] = useState(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  // Bumped on every start and on unmount, so a permission prompt answered late cannot revive the camera.
  const requestRef = useRef(0);

  const stop = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setSettings(null);
  };

  const start = async (deviceId = selected) => {
    const request = ++requestRef.current;
    stop();
    setStatusKey("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: deviceId ? { ...PREFERRED_VIDEO, deviceId: { exact: deviceId } } : PREFERRED_VIDEO,
      });
      if (request !== requestRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setSettings(stream.getVideoTracks()[0]?.getSettings() || null);
      await refreshDevices();
      if (request === requestRef.current) setStatusKey("live");
    } catch (error) {
      if (request === requestRef.current) setStatusKey(accessStatusFromError(error));
    }
  };

  useEffect(() => {
    start();
    return () => {
      requestRef.current += 1;
      stop();
    };
    // Start once on mount; device changes go through the selector handler.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const options = deviceOptions(devices, t("webcam.camera"));
  const value = selected || options[0]?.value || "";
  const isLive = statusKey === "live";

  return (
    <TestPage
      icon={Camera}
      title={testHeading(t, "webcam")}
      description={t("tests.webcam.does")}
      instructions={t("tests.webcam.instructions")}
      howToLabel={t("app.howTo")}
      status={{ label: t(`status.${statusKey}`), tone: STATUS_TONE[statusKey] }}
    >
      <AccessBanner statusKey={statusKey} onRetry={() => start()} permission="camera" t={t} />
      <Card padding={6}>
        <VStack gap={5}>
          <HStack gap={3} vAlign="end" wrap="wrap">
            <StackItem size="fill">
              <Selector
                label={t("webcam.camera")}
                options={options}
                value={value || undefined}
                placeholder={t("common.noDevices")}
                isDisabled={options.length === 0}
                width="100%"
                onChange={(id) => {
                  setSelected(id);
                  start(id);
                }}
              />
            </StackItem>
            <Button label={t("webcam.restart")} icon={<Icon icon={RefreshCw} />} onClick={() => start()} />
          </HStack>
          <span className={isLive ? "video-frame is-live" : "video-frame"}>
            <video ref={videoRef} autoPlay muted playsInline />
            {!isLive && (
              <span className="video-placeholder">
                <EmptyState
                  icon={<Icon icon={VideoOff} size="lg" />}
                  title={t("webcam.noPreview")}
                  description={t("webcam.noPreviewBody")}
                  isCompact
                />
              </span>
            )}
          </span>
          {settings && (
            <MetadataList orientation="horizontal">
              <MetadataListItem label={t("webcam.resolution")}>
                {settings.width && settings.height ? `${settings.width} × ${settings.height}` : "—"}
              </MetadataListItem>
              <MetadataListItem label={t("webcam.frameRate")}>
                {settings.frameRate ? `${Math.round(settings.frameRate)} fps` : "—"}
              </MetadataListItem>
            </MetadataList>
          )}
        </VStack>
      </Card>
    </TestPage>
  );
}
