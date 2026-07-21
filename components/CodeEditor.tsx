"use client";

import { useEffect, useRef, useState } from "react";
import { EditorView, basicSetup } from "codemirror";
import { EditorState } from "@codemirror/state";
import { javascript } from "@codemirror/lang-javascript";
import { oneDark } from "@codemirror/theme-one-dark";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export default function CodeEditor({ value, onChange }: Props) {
  const editorRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!editorRef.current) return;

    const updateListener = EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        onChange(update.state.doc.toString());
      }
      if (update.focusChanged) {
        setFocused(update.view.hasFocus);
      }
    });

    const tabHandler = EditorView.domEventHandlers({
      keydown: (event, view) => {
        if (event.key === "Tab") {
          event.preventDefault();
          view.dispatch({
            changes: {
              from: view.state.selection.main.head,
              insert: "  ",
            },
            selection: { anchor: view.state.selection.main.head + 2 },
          });
          return true;
        }
        return false;
      },
    });

    const state = EditorState.create({
      doc: value,
      extensions: [
        basicSetup,
        tabHandler,
        javascript(),
        oneDark,
        updateListener,
        EditorView.lineWrapping,
      ],
    });

    const view = new EditorView({
      state,
      parent: editorRef.current,
    });

    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  return (
    <div
      ref={editorRef}
      className={`rounded-lg overflow-hidden border transition-all duration-300 ${
        focused
          ? "border-indigo-500 shadow-[0_0_30px_rgba(99,102,241,0.15)]"
          : "border-white/5"
      }`}
      style={{ minHeight: "160px" }}
    />
  );
}
