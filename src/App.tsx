import { memo, useEffect, useState } from "react";
import type { FC, KeyboardEvent } from "react";

import {
  Select,
  SelectGroup,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemTitle,
} from "@/components/ui/item";
import { Checkbox } from "@/components/ui/checkbox";

type StatusType = {
  label: string;
  value: "all" | "uncomplete" | "completed";
};

type TodeItem = {
  id: number;
  title: string;
  status: "uncomplete" | "completed";
};

const App: FC = () => {
  const [statusList] = useState<StatusType[]>([
    { label: "全部", value: "all" },
    { label: "未完成", value: "uncomplete" },
    { label: "已完成", value: "completed" },
  ]);
  const [task, setTask] = useState("");
  const [taskId, setTaskId] = useState<number | null>(null);
  const [editVal, setEditVal] = useState("");
  const [doneList, setDoneList] = useState<TodeItem[]>(() => {
    const list = localStorage.getItem("todoList");
    return list ? JSON.parse(list) : [];
  });

  const [selStatus, setSelStatus] = useState<
    "all" | "uncomplete" | "completed"
  >("all");

  const filterList =
    selStatus === "all"
      ? doneList
      : doneList.filter((item) => item.status === selStatus);

  const unNumTotal = doneList.filter(
    (item) => item.status === "uncomplete",
  ).length;

  useEffect(() => {
    localStorage.setItem("todoList", JSON.stringify(doneList));
  }, [doneList]);

  function addTask() {
    if (!task.trim()) return;
    const newList = [...doneList];
    newList.push({
      id: Date.now(),
      title: task,
      status: "uncomplete",
    });
    setDoneList(newList);
    setTask("");
  }

  function removeTask(index: number) {
    const newList = [...doneList];
    newList.splice(index, 1);
    setDoneList(newList);
  }

  function changeStatus(index: number) {
    const newList = [...doneList];
    newList[index].status = "completed";
    setDoneList(newList);
  }

  function clearTask() {
    const newList = [...doneList];
    const unList = newList.filter((item) => item.status !== "completed");
    setDoneList(unList);
  }

  function handleEdit(item: TodeItem) {
    setTaskId(item.id);
    setEditVal(item.title);
  }

  function saveTask() {
    const newList = [...doneList];
    if (editVal.trim()) {
      newList.map((item) => {
        if (item.id === taskId) {
          item.title = editVal;
        }
        return item;
      });
    }
    setDoneList(newList);
    setTaskId(null);
    setEditVal("");
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === "Escape") setTaskId(null);
    if (e.key === "Enter") saveTask();
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <div className="w-2/4">
        <div className="flex gap-2 mb-2">
          <Select
            value={selStatus}
            onValueChange={(e) =>
              setSelStatus(e as "all" | "uncomplete" | "completed")
            }
          >
            <SelectTrigger className="w-full max-w-48">
              <SelectValue placeholder="状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {statusList.map((item) => {
                  return (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  );
                })}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={clearTask}>
            一键清除已完成任务
          </Button>
          <Button variant="outline">待办数量-{unNumTotal}</Button>
        </div>
        <div className="w-2/4 flex gap-2 mb-2">
          <Input
            placeholder="添加待办事项"
            value={task}
            onChange={(e) => setTask(e.target.value)}
          />
          <Button variant="outline" onClick={addTask}>
            添加待办
          </Button>
        </div>
        <div className="">
          {filterList.map((item, index) => {
            return (
              <Item className="mb-1.5" variant="outline" key={item.id}>
                <ItemContent onDoubleClick={() => handleEdit(item)}>
                  <Checkbox
                    checked={item.status === "completed"}
                    onCheckedChange={() => changeStatus(index)}
                  />
                  {item.id === taskId ? (
                    <Input
                      value={editVal}
                      onChange={(e) => setEditVal(e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e)}
                      onBlur={saveTask}
                      autoFocus
                    />
                  ) : (
                    <ItemTitle>{item.title}</ItemTitle>
                  )}
                </ItemContent>
                <ItemActions>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeTask(index)}
                  >
                    删除
                  </Button>
                </ItemActions>
              </Item>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default memo(App);
