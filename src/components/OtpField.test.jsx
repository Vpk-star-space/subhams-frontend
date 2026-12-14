import {render, screen, fireEvent, waitFor} from "@testing-library/react";
import OtpField, { LoginIdentifier } from "./OtpField";
import { VideoStories } from "./FeatureGuide";

test("paste preserves leading zeroes and rejects ambiguous email content",()=>{
  const onValue=jest.fn();
  render(<OtpField onValue={onValue} value=""/>);
  const field=screen.getByRole("textbox");
  fireEvent.paste(field,{clipboardData:{getData:()=>"01 23 45"}});
  expect(onValue).toHaveBeenCalledWith("012345");
  fireEvent.paste(field,{clipboardData:{getData:()=>"123456 or 654321"}});
  expect(onValue).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("status")).toHaveTextContent("Paste one");
});

test("clipboard is requested on tap only and denial leaves native paste available",async()=>{
  const old=Object.getOwnPropertyDescriptor(navigator,"clipboard");
  const readText=jest.fn().mockResolvedValueOnce("Code 123456").mockRejectedValueOnce(new Error("denied"));
  Object.defineProperty(navigator,"clipboard",{configurable:true,value:{readText}});
  try {
    const onValue=jest.fn();
    render(<OtpField onValue={onValue} value=""/>);
    expect(readText).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("Paste"));
    await waitFor(()=>expect(onValue).toHaveBeenCalledWith("123456"));
    fireEvent.click(screen.getByText("Paste"));
    expect(await screen.findByRole("status")).toHaveTextContent("Ctrl+V");
    expect(screen.getByRole("textbox")).toHaveFocus();
  } finally {
    if(old) Object.defineProperty(navigator,"clipboard",old);
    else delete navigator.clipboard;
  }
});

test("tutorial viewer advances, navigates back, and closes",()=>{
  render(<VideoStories language="en"/>);
  fireEvent.click(screen.getByRole("button",{name:/Save a receipt/}));
  expect(screen.getByRole("dialog")).toHaveAccessibleName("Save a receipt");
  fireEvent.ended(screen.getByLabelText("Save a receipt",{selector:"video"}));
  expect(screen.getByRole("dialog")).toHaveAccessibleName("Hide amounts");
  fireEvent.click(screen.getByText("Previous"));
  expect(screen.getByRole("dialog")).toHaveAccessibleName("Save a receipt");
  fireEvent.click(screen.getByText("Next"));
  fireEvent.click(screen.getByRole("button",{name:"Close video"}));
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("paste remains available without clipboard access",()=>{
  render(<OtpField value="" onValue={jest.fn()}/>);
  fireEvent.click(screen.getByText("Paste"));
  expect(screen.getByRole("textbox")).toHaveFocus();
  expect(screen.getByRole("status")).toHaveTextContent("Ctrl+V");
});

test("copy only writes the entered email on request",async()=>{
  const old=Object.getOwnPropertyDescriptor(navigator,"clipboard");
  const writeText=jest.fn().mockResolvedValue();
  Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText}});
  try {
    const {rerender}=render(<LoginIdentifier value="sample"/>);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<LoginIdentifier value="sample@example.invalid"/>);
    fireEvent.click(screen.getByRole("button",{name:"Copy email"}));
    expect(await screen.findByRole("status")).toHaveTextContent("Email copied");
    expect(writeText).toHaveBeenCalledWith("sample@example.invalid");
  } finally {
    if(old) Object.defineProperty(navigator,"clipboard",old);
    else delete navigator.clipboard;
  }
});

test("music follows video playback and releases the audio context",()=>{
  const old=window.AudioContext;
  const samples=new Float32Array(256000);
  const audio={createBuffer:()=>({getChannelData:()=>samples}),createBufferSource:()=>({connect:jest.fn(),start:jest.fn()}),
    suspend:jest.fn().mockResolvedValue(),resume:jest.fn().mockResolvedValue(),close:jest.fn().mockResolvedValue()};
  window.AudioContext=jest.fn(()=>audio);
  try {
    render(<VideoStories language="en"/>);
    expect(window.AudioContext).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button",{name:"Save a receipt"}));
    const video=screen.getByLabelText("Save a receipt",{selector:"video"});
    fireEvent.playing(video);
    expect(audio.resume).toHaveBeenCalledTimes(1);
    expect(samples.some(x=>Math.abs(x)>.01)).toBe(true);
    audio.suspend.mockClear();
    fireEvent.pause(video);
    expect(audio.suspend).toHaveBeenCalledTimes(1);
    fireEvent.playing(video);
    fireEvent.click(screen.getByRole("button",{name:"Music"}));
    expect(audio.suspend).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole("button",{name:"Close video"}));
    expect(audio.close).toHaveBeenCalledTimes(1);
  } finally {window.AudioContext=old;}
});

test("guest demo opens directly and can be skipped",()=>{
  render(<VideoStories language="en" demo/>);
  fireEvent.click(screen.getByRole("button",{name:/Watch a 30-second demo/}));
  expect(screen.getByRole("dialog")).toHaveAccessibleName("Add an expense");
  fireEvent.click(screen.getByRole("button",{name:"Skip"}));
  expect(screen.queryByRole("dialog")).toBeNull();
});
