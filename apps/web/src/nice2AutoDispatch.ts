export function autoDispatchCopy(enabled: boolean) {
  return enabled
    ? { label: "自动处理已开启", detail: "新任务会直接交给 OpenClaw，无需逐条通知。" }
    : { label: "开启自动处理", detail: "开启后，新任务的最小必要上下文会自动交给 OpenClaw 订阅模型。" };
}

export function autoDispatchPayload(enabled: boolean) {
  return { enabled, acknowledge_private_context: enabled };
}
