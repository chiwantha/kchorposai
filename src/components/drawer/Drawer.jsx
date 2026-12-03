"use client";
import Button from "../button/Button";
import {
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerSlide,
  DrawerTitle,
  DrawerTrigger,
} from "../drawerslide/DrawerSlide";

const Drawer = ({
  title,
  description,
  responsiveWidths,
  button,
  close,
  form,
  open,
  setOpen,
  callback,
  rounded,
  onCloseCallback,
  onOpenCallback,
  trigger = true,
}) => {
  return (
    <div className="">
      <DrawerSlide
        open={open}
        onOpenChange={setOpen}
        onClose={onCloseCallback}
        onOpen={onOpenCallback}
      >
        {trigger && (
          <DrawerTrigger>
            <Button
              name={button || "New"}
              click={callback}
              rounded={rounded || false}
              pd={`px-4 py-1.5`}
              bg={`bg-green-500 hover:bg-green-600 text-white`}
            />
          </DrawerTrigger>
        )}

        <DrawerContent
          className={`bg-white p-4 border-none ${responsiveWidths || `md:min-w-[62%] min-w-screen lg:min-w-[55%] xl:min-w-[45%]`}`}
        >
          <DrawerHeader className={`px-0 ${!title && "hidden"}`}>
            <DrawerTitle>{title}</DrawerTitle>
            {/* <DrawerDescription>{description}</DrawerDescription> */}
          </DrawerHeader>

          <div>{form}</div>

          <DrawerFooter>
            {close && (
              <DrawerClose>
                <Button name="Close" />
              </DrawerClose>
            )}
          </DrawerFooter>
        </DrawerContent>
      </DrawerSlide>
    </div>
  );
};

export default Drawer;
