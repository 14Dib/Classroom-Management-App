import { Button, Modal } from 'flowbite-react';
import { FC, useState } from 'react';
import { HiOutlineExclamationCircle } from 'react-icons/hi';

interface DeleteConfirmationModalProps {
    show: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

const DeleteConfirmationModal: FC<DeleteConfirmationModalProps> = ({ show, onClose, onConfirm }) => {
    const [loading, setLoading] = useState(false);

    const handleConfirm = async () => {
        setLoading(true);
        await onConfirm();
        setLoading(false);
    };

    return (
        <Modal show={show} size="md" onClose={onClose} popup>
            <Modal.Header />
            <Modal.Body>
                <div className="text-center">
                    <HiOutlineExclamationCircle className="mx-auto mb-4 h-14 w-14 text-gray-400 dark:text-gray-200" />
                    <h3 className="mb-5 text-lg font-normal text-gray-500 dark:text-gray-400">
                        Are you sure you want to delete this?
                    </h3>
                    <div className="flex justify-center gap-4">
                        <Button color="failure" onClick={handleConfirm} disabled={loading}>
                            {loading ? "Deleting..." : "Yes, I'm sure"}
                        </Button>
                        <Button color="gray" onClick={onClose} disabled={loading}>
                            No, cancel
                        </Button>
                    </div>
                </div>
            </Modal.Body>
        </Modal>
    );
};

export default DeleteConfirmationModal;