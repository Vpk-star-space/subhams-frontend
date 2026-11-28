import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import VoiceAssistantModal from "./VoiceAssistantModal";

describe("VoiceAssistantModal", () => {
  const originalRecognition = window.SpeechRecognition;
  const originalSpeechSynthesis = Object.getOwnPropertyDescriptor(window, "speechSynthesis");
  const originalSpeechUtterance = Object.getOwnPropertyDescriptor(window, "SpeechSynthesisUtterance");
  const recognitions = [];

  beforeEach(() => {
    recognitions.length = 0;
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: { cancel: jest.fn(), speak: jest.fn(), getVoices: () => [] },
    });
    window.SpeechSynthesisUtterance = class {
      constructor(text) {
        this.text = text;
      }
    };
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
    if (originalSpeechSynthesis) Object.defineProperty(window, "speechSynthesis", originalSpeechSynthesis);
    else delete window.speechSynthesis;
    if (originalSpeechUtterance) Object.defineProperty(window, "SpeechSynthesisUtterance", originalSpeechUtterance);
    else delete window.SpeechSynthesisUtterance;
  });

  it("uses the selected recognition locale and parses Telugu speech", async () => {
    const onSaveEntry = jest.fn().mockResolvedValue({ ok: true });
    render(<VoiceAssistantModal open onClose={jest.fn()} language="en" onSaveEntry={onSaveEntry} />);

    fireEvent.click(screen.getByRole("button", { name: /Tap to Speak/ }));
    expect(recognitions[0].lang).toBe("en-IN");

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "తెలుగు" }));
      await new Promise((resolve) => setTimeout(resolve, 1));
    });
    expect(recognitions[1].lang).toBe("te-IN");
    await act(async () => {
      const finalResult = [{ transcript: "నాకు 500 ఆదాయం జీతం" }];
      finalResult.isFinal = true;
      recognitions[1].onresult({ results: [finalResult] });
    });
    expect(screen.getByText("నమోదు ప్రివ్యూ")).toBeInTheDocument();
    expect(screen.getByDisplayValue("500")).toBeInTheDocument();
    expect(screen.getByText("జీతం")).toBeInTheDocument();
    expect(window.speechSynthesis.speak).toHaveBeenCalledWith(
      expect.objectContaining({ lang: "te-IN" }),
    );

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

  it("shows founder information and speaks the local about answer", () => {
    render(<VoiceAssistantModal open onClose={jest.fn()} language="en" onSaveEntry={jest.fn()} />);
    fireEvent.change(screen.getByPlaceholderText("Or type here..."), {
      target: { value: "Who made this app?" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Show answer" }));

    expect(screen.getByText("About Subhams PMMS")).toBeInTheDocument();
    expect(screen.getByText("Venkata Pavan Kumar Amarthaluri")).toBeInTheDocument();
    expect(window.speechSynthesis.speak).toHaveBeenCalledWith(
      expect.objectContaining({
        lang: "en-IN",
        text: expect.stringContaining("Venkata Pavan Kumar Amarthaluri"),
      }),
    );
  });

  it("does not speak local answers while voice is muted", () => {
    render(<VoiceAssistantModal open onClose={jest.fn()} language="en" onSaveEntry={jest.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: /Mute Voice/ }));
    fireEvent.change(screen.getByPlaceholderText("Or type here..."), {
      target: { value: "Hello" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Show answer" }));

    expect(screen.getByText("Hello! I can help you use Subhams PMMS.")).toBeInTheDocument();
    expect(window.speechSynthesis.speak).not.toHaveBeenCalled();
  });

  it("shows the backend save error and keeps the entry preview open", async () => {
    const onSaveEntry = jest.fn().mockResolvedValue({ ok: false, error: "Database unavailable." });
    render(<VoiceAssistantModal open onClose={jest.fn()} language="en" onSaveEntry={onSaveEntry} />);

    fireEvent.change(screen.getByPlaceholderText("Or type here..."), {
      target: { value: "500 salary income" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Show answer" }));
    fireEvent.click(screen.getByRole("button", { name: /OK, Add Entry/ }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Database unavailable.");
    expect(screen.getByText("Entry Preview")).toBeInTheDocument();
  });
});
