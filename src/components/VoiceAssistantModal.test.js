import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import VoiceAssistantModal from "./VoiceAssistantModal";

describe("VoiceAssistantModal", () => {
  const originalRecognition = window.SpeechRecognition;
  const recognitions = [];

  beforeEach(() => {
    recognitions.length = 0;
    window.SpeechRecognition = class {
      constructor() {
        this.lang = "";
        recognitions.push(this);
      }
      start() {}
      stop() {
        this.onend?.();
      }
      abort() {}
    };
  });

  afterEach(() => {
    if (originalRecognition) window.SpeechRecognition = originalRecognition;
    else delete window.SpeechRecognition;
  });

  it("uses the selected recognition locale and parses Telugu speech", async () => {
    const onSaveEntry = jest.fn().mockResolvedValue(true);
    render(<VoiceAssistantModal open onClose={jest.fn()} language="en" onSaveEntry={onSaveEntry} />);

    fireEvent.click(screen.getByRole("button", { name: /Tap to Speak/ }));
    expect(recognitions[0].lang).toBe("en-IN");

    fireEvent.click(screen.getByRole("button", { name: "తెలుగు" }));
    expect(recognitions[0].lang).toBe("te-IN");
    await act(async () => {
      recognitions[0].onresult({ results: [[{ transcript: "నాకు 500 ఆదాయం జీతం" }]] });
    });
    expect(screen.getByText("నమోదు ప్రివ్యూ")).toBeInTheDocument();
    expect(screen.getByDisplayValue("500")).toBeInTheDocument();
    expect(screen.getByText("జీతం")).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /సరే, నమోదు చేయి/ }));
      await Promise.resolve();
    });
    expect(onSaveEntry).toHaveBeenCalledWith("income", expect.objectContaining({
      amount: 500,
      category: "Salary",
      forceCreate: true,
    }));
  });

  it("routes starter actions to the local feature and privacy cards", () => {
    render(<VoiceAssistantModal open onClose={jest.fn()} language="en" onSaveEntry={jest.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: /Explain Features/ }));
    expect(screen.getByText("Subhams PMMS features")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Privacy & Trust/ }));
    expect(screen.getByText("Your Privacy & Security")).toBeInTheDocument();
    expect(screen.getByText(/does not connect to your bank, UPI, or ATM PIN/i)).toBeInTheDocument();
  });
});
